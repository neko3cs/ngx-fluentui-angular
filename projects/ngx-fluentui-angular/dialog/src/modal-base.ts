import { FocusTrapFactory, InteractivityChecker } from '@angular/cdk/a11y';
import {
  type OverlayRef,
  OverlayKeyboardDispatcher,
  createBlockScrollStrategy,
  createGlobalPositionStrategy,
  createOverlayRef,
} from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { DOCUMENT } from '@angular/common';
import {
  DestroyRef,
  Injectable,
  Directive,
  ElementRef,
  Injector,
  type TemplateRef,
  ViewContainerRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  model,
  untracked,
  viewChild,
} from '@angular/core';
import { FuiIdGenerator, FuiRestoreTargets } from '@neko3cs/ngx-fluentui-angular/core';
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

/** Keeps the empty overlay until the exit animation has finished. */
const DETACH_DELAY_MS = 600;

const TABBABLE_CANDIDATES =
  'a[href], area[href], button, input, select, textarea, summary, iframe, audio[controls], ' +
  'video[controls], [contenteditable], [tabindex]';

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
 * Templates define `#modal`, which renders the backdrop and `#surface` while `open()` is `true`.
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

  private overlayRef: OverlayRef | null = null;
  private detachTimer: ReturnType<typeof setTimeout> | undefined;
  private triggerElement: HTMLElement | null = null;
  /** Element that had the focus when it was opened. */
  private restoreTarget: HTMLElement | null = null;

  /** ID of the title, which names the surface. */
  readonly titleId = inject(FuiIdGenerator).next('dialog-title');
  /** Whether it is inside another dialog or drawer, whose backdrop is already visible. */
  protected readonly isNested = inject(FuiModalBase, { optional: true, skipSelf: true }) !== null;

  /** Whether it is open (two-way bindable). */
  readonly open = model(false);

  /** How it blocks the page. Defaults to `'modal'`. */
  readonly modalType = input<FuiModalType>('modal');

  protected readonly isModal = computed(() => this.modalType() !== 'non-modal');
  protected readonly role = computed(() =>
    this.modalType() === 'alert' ? 'alertdialog' : 'dialog',
  );

  constructor() {
    const focusTraps = inject(FocusTrapFactory);
    const scrollBlock = inject(ModalScrollLock);
    const restoreTargets = inject(FuiRestoreTargets);

    afterRenderEffect(() => {
      if (this.open()) {
        untracked(() => this.attach());
      } else {
        this.scheduleDetach();
      }
    });

    afterRenderEffect((onCleanup) => {
      if (this.open() && this.isModal()) {
        onCleanup(scrollBlock.acquire());
      }
    });

    afterRenderEffect((onCleanup) => {
      const surface = this.surface()?.nativeElement;
      if (surface && this.isModal()) {
        const trap = focusTraps.create(surface);
        onCleanup(() => trap.destroy());
      }
    });

    restoreTargets.track(
      this.surface,
      () => this.restoreTarget,
      () => {
        const target = restoreTargets.resolve(this.restoreTarget);
        (target?.isConnected ? target : this.triggerElement)?.focus({ preventScroll: true });
      },
    );
    afterRenderEffect(() => {
      const surface = this.surface()?.nativeElement;
      if (!surface) {
        return;
      }
      const active = this.document.activeElement as HTMLElement | null;
      this.restoreTarget = active && active !== this.document.body ? active : this.triggerElement;
      (this.firstTabbable(surface) ?? surface).focus({ preventScroll: true });
    });

    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.detachTimer);
      this.overlayRef?.dispose();
    });
  }

  /** @internal */
  onTrigger(element: HTMLElement, action: FuiDialogTriggerAction | undefined): void {
    const isInside = this.surface()?.nativeElement.contains(element) ?? false;
    const shouldOpen = (action ?? (isInside ? 'close' : 'open')) === 'open';
    if (shouldOpen && !isInside) {
      this.triggerElement = element;
    }
    this.open.set(shouldOpen);
  }

  protected onBackdropClick(): void {
    if (this.modalType() === 'modal') {
      this.open.set(false);
    }
  }

  private readonly keyboard = inject(OverlayKeyboardDispatcher);
  private onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !event.isComposing && !event.defaultPrevented) {
      // Keep Escape from also closing an enclosing dialog, popover, etc.
      event.preventDefault();
      event.stopImmediatePropagation();
      this.open.set(false);
    }
  }

  private attach(): void {
    clearTimeout(this.detachTimer);
    // The last overlay may still show its exit animation below others that were opened since.
    this.overlayRef?.dispose();
    this.overlayRef = createOverlayRef(this.injector, {
      panelClass: 'fui-modal-pane',
      positionStrategy: createGlobalPositionStrategy(this.injector),
      width: '100%',
      height: '100%',
      // The page stays usable next to a non-modal dialog, so its key presses are left alone.
      eventPredicate: (event) =>
        event.type !== 'keydown' ||
        this.isModal() ||
        (this.surface()?.nativeElement.contains(event.target as Node) ?? false),
    });
    // Register the pane for CDK outside-click hit testing in parent overlays.
    this.overlayRef.outsidePointerEvents().subscribe();
    this.overlayRef.keydownEvents().subscribe((event) => this.onKeyDown(event));
    this.overlayRef.attach(new TemplatePortal(this.modalTemplate(), this.viewContainer));
    bindFluentOverlayTheme(this.overlayRef, this.injector);
  }

  private scheduleDetach(): void {
    clearTimeout(this.detachTimer);
    if (this.overlayRef?.hasAttached()) {
      this.keyboard.remove(this.overlayRef);
      this.detachTimer = setTimeout(() => this.overlayRef?.detach(), DETACH_DELAY_MS);
    }
  }

  private firstTabbable(surface: HTMLElement): HTMLElement | undefined {
    return Array.from(surface.querySelectorAll<HTMLElement>(TABBABLE_CANDIDATES)).find(
      (element) =>
        this.interactivity.isFocusable(element) && this.interactivity.isTabbable(element),
    );
  }
}

/**
 * Opens the enclosing dialog or overlay drawer, or closes it when used in its surface. Apply it to
 * a `<button type="button">`, e.g. with `fuiButton`.
 */
@Directive({ selector: '[fuiDialogTrigger]', host: { '(click)': 'onClick()' } })
export class FuiDialogTrigger {
  private readonly modal = inject(FuiModalBase);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** What a click does. Defaults to `'close'` inside the surface, else `'open'`. */
  readonly action = input<FuiDialogTriggerAction | undefined>(undefined);

  protected onClick(): void {
    this.modal.onTrigger(this.hostElement, this.action());
  }
}
