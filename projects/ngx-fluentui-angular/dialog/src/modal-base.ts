import { FocusTrapFactory, InteractivityChecker } from '@angular/cdk/a11y';
import {
  type OverlayRef,
  OverlayKeyboardDispatcher,
  OverlayOutsideClickDispatcher,
  createBlockScrollStrategy,
  createGlobalPositionStrategy,
  createOverlayRef,
} from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { DOCUMENT } from '@angular/common';
import {
  DestroyRef,
  Injectable,
  InjectionToken,
  Directive,
  ElementRef,
  Injector,
  type TemplateRef,
  ViewContainerRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import {
  FuiIdGenerator,
  FuiRestoreTargets,
  createKeptMotion,
  getTabbableElements,
} from '@neko3cs/ngx-fluentui-angular/core';
import { bindFluentOverlayTheme } from '@neko3cs/ngx-fluentui-angular/theme';

/**
 * How a dialog or overlay drawer blocks the page, matching `@fluentui/react-components` v9:
 * - `'modal'`: with a backdrop; clicking it closes the dialog
 * - `'alert'`: like `'modal'`, but the backdrop does not close it
 * - `'non-modal'`: without a backdrop; the page stays usable
 */
export type FuiModalType = 'modal' | 'non-modal' | 'alert';

/** What a click on {@link FuiDialogTrigger} does. */
export type FuiDialogTriggerAction = 'open' | 'close';

/** What the user did to open or close a dialog. */
export type FuiDialogOpenChangeType = 'triggerClick' | 'backdropClick' | 'escapeKeyDown';

/** Request of the user to open or close a dialog or overlay drawer, which can be canceled. */
export class FuiDialogOpenChange {
  private isPrevented = false;

  constructor(
    /** Whether it is about to open or to close. */
    readonly open: boolean,
    /** What the user did. */
    readonly type: FuiDialogOpenChangeType,
    /** Event that caused the request. */
    readonly event: Event,
  ) {}

  /** Whether the request was canceled. */
  get defaultPrevented(): boolean {
    return this.isPrevented;
  }

  /** Cancels the request, so that `open` does not change. */
  preventDefault(): void {
    this.isPrevented = true;
  }
}

/** `moveBefore()` keeps the state of the moved element, e.g. its scroll position. */
type ContainerElement = HTMLElement & { moveBefore?(node: Node, child: Node | null): void };

/** Identifies the modal whose surface an injected trigger is rendered inside. @internal */
export const FUI_MODAL_SURFACE_OWNER = new InjectionToken<FuiModalBase | null>(
  'FuiModalBase surface owner',
);

/** Keeps the empty overlay until the exit animation has finished. */
const DETACH_DELAY_MS = 600;

@Injectable({ providedIn: 'root' })
class ModalScrollLock {
  private readonly strategy = createBlockScrollStrategy(inject(Injector));
  private count = 0;
  acquire() {
    if (++this.count === 1) this.strategy.enable();
    return () => {
      if (--this.count === 0) this.strategy.disable();
    };
  }
}

/**
 * Overlay, focus, scroll and dismissal handling shared by `FuiDialog` and `FuiOverlayDrawer`.
 *
 * Templates define `#modal`, which renders the backdrop and `#surface` while `isRendered()` is
 * `true`.
 * @internal
 */
@Directive()
export abstract class FuiModalBase {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly interactivity = inject(InteractivityChecker);
  private readonly modalTemplate = viewChild.required<TemplateRef<unknown>>('modal');
  private readonly surface = viewChild<ElementRef<HTMLElement>>('surface');
  private readonly openSurface = computed(() => (this.open() ? this.surface() : undefined));

  private overlayRef: OverlayRef | null = null;
  /** Element that contains the overlay instead of `<body>`. */
  private overlayParent: HTMLElement | null = null;
  private mountClasses: string[] = [];
  private unbindTheme: (() => void) | undefined;
  private detachTimer: ReturnType<typeof setTimeout> | undefined;
  private triggerElement: HTMLElement | null = null;
  /** Element that had the focus when it was opened. */
  private restoreTarget: HTMLElement | null = null;

  /** ID of the title, which names the surface. */
  readonly titleId = inject(FuiIdGenerator).next('dialog-title');
  private readonly parent = inject(FuiModalBase, { optional: true, skipSelf: true });
  /** Whether the backdrop is visible although it is inside another dialog or drawer. */
  protected readonly alwaysDims: boolean = this.parent?.alwaysDims ?? false;
  /** Whether the backdrop is transparent, because the one of the parent is already visible. */
  protected readonly isBackdropTransparent = computed(
    () => this.parent !== null && !this.alwaysDims,
  );

  /** Whether it is open (two-way bindable). */
  readonly open = model(false);

  /** How it blocks the page. Defaults to `'modal'`. */
  readonly modalType = input<FuiModalType>('modal');

  /**
   * Whether the content is removed from the DOM when it closes. Set it to `false` to keep the state
   * of the content; it is then rendered before it is opened for the first time. Defaults to `true`.
   */
  readonly unmountOnClose = input(true, { transform: booleanAttribute });

  /**
   * Emits before a trigger, the backdrop or Escape opens or closes it. Call `preventDefault()` to
   * cancel that. Setting `open` does not emit.
   */
  readonly beforeOpenChange = output<FuiDialogOpenChange>();

  protected readonly isRendered = computed(() => this.open() || !this.unmountOnClose());
  protected readonly keptMotion = createKeptMotion(this.open, this.unmountOnClose);
  protected readonly isModal = computed(() => this.modalType() !== 'non-modal');
  protected readonly role = computed(() =>
    this.modalType() === 'alert' ? 'alertdialog' : 'dialog',
  );

  constructor() {
    const focusTraps = inject(FocusTrapFactory);
    const scrollBlock = inject(ModalScrollLock);
    const restoreTargets = inject(FuiRestoreTargets);

    afterRenderEffect(() => {
      const mountNode = this.getMountNode();
      const parent = mountNode === this.document.body ? null : mountNode;
      if (this.open()) {
        untracked(() => this.show(parent));
      } else if (this.unmountOnClose()) {
        this.scheduleDetach();
      } else {
        untracked(() => this.keepHidden(parent));
      }
    });

    afterRenderEffect(() => {
      const mountClassName = this.getMountClassName();
      untracked(() => this.syncMountClasses(mountClassName));
    });

    afterRenderEffect((onCleanup) => {
      if (this.open() && this.isModal()) {
        onCleanup(scrollBlock.acquire());
      }
    });

    afterRenderEffect((onCleanup) => {
      const surface = this.openSurface()?.nativeElement;
      if (surface && this.isModal()) {
        const trap = focusTraps.create(surface);
        onCleanup(() => trap.destroy());
      }
    });

    restoreTargets.track(
      this.openSurface,
      () => this.restoreTarget,
      () => {
        const target = restoreTargets.resolve(this.restoreTarget);
        (target?.isConnected ? target : this.triggerElement)?.focus({ preventScroll: true });
      },
    );
    let wasOpen = false;
    afterRenderEffect(() => {
      const surface = this.openSurface()?.nativeElement;
      if (!surface) {
        wasOpen = false;
        return;
      }
      if (!wasOpen) {
        wasOpen = true;
        const active = this.document.activeElement as HTMLElement | null;
        this.restoreTarget = active && active !== this.document.body ? active : this.triggerElement;
      }
      (getTabbableElements(surface, this.interactivity)[0] ?? surface).focus({
        preventScroll: true,
      });
    });

    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.detachTimer);
      this.overlayRef?.dispose();
    });
  }

  /** Element that contains the overlay. Defaults to `<body>`. */
  protected getMountNode(): HTMLElement | null {
    return null;
  }

  /** Optional space-separated CSS class names applied to the overlay mount host element. */
  protected getMountClassName(): string | undefined {
    return undefined;
  }

  /** @internal */
  requestOpenChange(open: boolean, type: FuiDialogOpenChangeType, event: Event): void {
    const change = new FuiDialogOpenChange(open, type, event);
    this.beforeOpenChange.emit(change);
    if (!change.defaultPrevented) {
      this.open.set(open);
    }
  }

  /** @internal */
  onTrigger(
    element: HTMLElement,
    action: FuiDialogTriggerAction | undefined,
    event: Event,
    isInsideByDi = false,
  ): void {
    const isInside = isInsideByDi || (this.surface()?.nativeElement.contains(element) ?? false);
    const shouldOpen = (action ?? (isInside ? 'close' : 'open')) === 'open';
    if (shouldOpen && !isInside) {
      this.triggerElement = element;
    }
    this.requestOpenChange(shouldOpen, 'triggerClick', event);
  }

  protected onBackdropClick(event: Event): void {
    if (this.modalType() === 'modal') {
      this.requestOpenChange(false, 'backdropClick', event);
    }
  }

  private readonly keyboard = inject(OverlayKeyboardDispatcher);
  private readonly outsideClicks = inject(OverlayOutsideClickDispatcher);
  private onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !event.isComposing && !event.defaultPrevented) {
      // Keep Escape from also closing an enclosing dialog, popover, etc.
      event.preventDefault();
      event.stopImmediatePropagation();
      this.requestOpenChange(false, 'escapeKeyDown', event);
    }
  }

  private show(parent: HTMLElement | null): void {
    clearTimeout(this.detachTimer);
    if (!this.unmountOnClose() && this.isAttachedTo(parent)) {
      this.bringToFront(this.overlayRef!);
    } else {
      this.attach(parent);
    }
    this.syncMountClasses(this.getMountClassName());
    this.unbindTheme?.();
    this.unbindTheme = bindFluentOverlayTheme(this.overlayRef!, this.injector);
  }

  /** Renders the closed content, or leaves it rendered. */
  private keepHidden(parent: HTMLElement | null): void {
    clearTimeout(this.detachTimer);
    if (!this.isAttachedTo(parent)) {
      this.attach(parent);
    }
    this.syncMountClasses(this.getMountClassName());
    this.keyboard.remove(this.overlayRef!);
    // An enclosing popover would otherwise consider it open.
    this.unbindTheme?.();
  }

  private syncMountClasses(className: string | undefined): void {
    const host = this.overlayRef?.hostElement;
    if (!host) {
      return;
    }
    if (this.mountClasses.length > 0) {
      host.classList.remove(...this.mountClasses);
    }
    this.mountClasses = className ? className.trim().split(/\s+/).filter(Boolean) : [];
    if (this.mountClasses.length > 0) {
      host.classList.add(...this.mountClasses);
    }
  }

  private isAttachedTo(parent: HTMLElement | null): boolean {
    return this.overlayParent === parent && (this.overlayRef?.hasAttached() ?? false);
  }

  /** Moves a kept overlay above those that were opened since it was attached. */
  private bringToFront(overlayRef: OverlayRef): void {
    const host = overlayRef.hostElement;
    if (host.hasAttribute('popover')) {
      host.hidePopover();
      host.showPopover();
    } else if (!this.overlayParent && host.nextElementSibling) {
      const container: ContainerElement = host.parentElement!;
      if (container.moveBefore) {
        container.moveBefore(host, null);
      } else {
        container.append(host);
      }
    }
    this.keyboard.add(overlayRef);
    this.outsideClicks.add(overlayRef);
  }

  private attach(parent: HTMLElement | null): void {
    // The last overlay may still show its exit animation below others that were opened since.
    this.overlayRef?.dispose();
    this.mountClasses = [];
    this.overlayRef = createOverlayRef(this.injector, {
      panelClass: 'fui-modal-pane',
      positionStrategy: createGlobalPositionStrategy(this.injector),
      width: '100%',
      height: '100%',
      // The top layer would ignore the position and overflow of the parent.
      ...(parent && { usePopover: false }),
      // The page stays usable next to a non-modal dialog, so its key presses are left alone.
      eventPredicate: (event) =>
        event.type !== 'keydown' ||
        this.isModal() ||
        (this.surface()?.nativeElement.contains(event.target as Node) ?? false),
    });
    this.overlayParent = parent;
    if (parent) {
      this.overlayRef.hostElement.classList.add('fui-modal-mount');
      parent.append(this.overlayRef.hostElement);
    }
    // Register the pane for CDK outside-click hit testing in parent overlays.
    this.overlayRef.outsidePointerEvents().subscribe();
    this.overlayRef.keydownEvents().subscribe((event) => this.onKeyDown(event));
    this.overlayRef.attach(new TemplatePortal(this.modalTemplate(), this.viewContainer));
  }

  private scheduleDetach(): void {
    clearTimeout(this.detachTimer);
    if (this.overlayRef?.hasAttached()) {
      this.keyboard.remove(this.overlayRef);
      this.detachTimer = setTimeout(() => this.overlayRef?.detach(), DETACH_DELAY_MS);
    }
  }
}

/**
 * Opens the enclosing dialog or overlay drawer, or closes it when used in its surface. Apply it to
 * a `<button type="button">`, e.g. with `fuiButton`.
 */
@Directive({ selector: '[fuiDialogTrigger]', host: { '(click)': 'onClick($event)' } })
export class FuiDialogTrigger {
  private readonly modal = inject(FuiModalBase, { optional: true });
  private readonly surfaceOwner = inject(FUI_MODAL_SURFACE_OWNER, { optional: true });
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** What a click does. Defaults to `'close'` inside the surface, else `'open'`. */
  readonly action = input<FuiDialogTriggerAction | undefined>(undefined);

  protected onClick(event: Event): void {
    this.modal?.onTrigger(this.hostElement, this.action(), event, this.surfaceOwner === this.modal);
  }
}
