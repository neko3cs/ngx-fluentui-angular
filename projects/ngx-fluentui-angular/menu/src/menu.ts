import { Directionality } from '@angular/cdk/bidi';
import {
  CdkConnectedOverlay,
  type ConnectedOverlayPositionChange,
  createCloseScrollStrategy,
  createRepositionScrollStrategy,
} from '@angular/cdk/overlay';
import { isPlatformBrowser, DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  InjectionToken,
  TemplateRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  PLATFORM_ID,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import {
  FuiIdGenerator,
  type FuiPositioning,
  FuiRestoreTargets,
  getConnectedPositions,
  getPlacedSide,
  injectPopupLocation,
} from '@neko3cs/ngx-fluentui-angular/core';
import { FluentOverlayTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { FuiMenuSafeZoneArea } from './safe-zone';
import type { Point } from './safe-zone-geometry';

/** Values of the checked checkbox and radio items by their `name`. */
export type FuiCheckedValues = Readonly<Record<string, readonly string[]>>;

/** Enables the safe zone of {@link FuiMenu}, optionally with another `timeout` in milliseconds. */
export type FuiMenuSafeZone = boolean | { readonly timeout?: number };

const DEFAULT_SAFE_ZONE_TIMEOUT = 300;

/** Dispatched on the item under the pointer when the safe zone of another item is removed. */
const SAFE_ZONE_TIMEOUT_EVENT = 'fuimenusafezonetimeout';

/** Items in the DOM order. Those of open submenus are in other overlays. @internal */
export const MENU_ITEM_SELECTOR =
  '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';

/**
 * Content of {@link FuiMenu}, rendered while it is open:
 * `<ng-template fuiMenuPopover><fui-menu-list>...</fui-menu-list></ng-template>`.
 */
@Directive({ selector: 'ng-template[fuiMenuPopover]' })
export class FuiMenuPopover {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

export const MENU_LIST_OWNER = new InjectionToken<FuiMenu>('FuiMenuList owner');

/**
 * Fluent 2 Menu following `@fluentui/react-components` v9. Contains a `[fuiMenuTrigger]` element
 * and an `<ng-template fuiMenuPopover>`. A menu nested in the list of another one, with a
 * `<fui-menu-item fuiMenuTrigger>`, is a submenu that also opens on hover.
 *
 * The first item is focused when it opens (except by hovering), and the trigger when it closes.
 * Escape and Arrow Left close a submenu; Escape, Tab, clicks outside and on items close the menu.
 */
@Component({
  selector: 'fui-menu',
  imports: [CdkConnectedOverlay, FluentOverlayTheme, FuiMenuSafeZoneArea, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['../../core/src/slide.css', './menu.css'],
  templateUrl: './menu.html',
})
export class FuiMenu {
  protected readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly restoreTargets = inject(FuiRestoreTargets);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly directionality = inject(Directionality);
  private readonly triggerId = inject(FuiIdGenerator).next('menu-trigger');
  private readonly parent = inject(MENU_LIST_OWNER, { optional: true });
  protected readonly content = contentChild(FuiMenuPopover);
  protected readonly surface = viewChild<ElementRef<HTMLElement>>('surface');

  /** Whether this menu is nested in another one. @internal */
  readonly isSubmenu = this.parent !== null;
  protected readonly trigger = signal<HTMLElement | null>(null);
  /** Position of the pointer while it is on the trigger. Only tracked for the safe zone. */
  protected readonly triggerPointer = signal<Point | null>(null);
  /** Changes when the surface was positioned. */
  protected readonly placement = signal(0);
  private readonly contextPoint = signal<Point | null>(null);
  /** ID of the trigger, which names the list. @internal */
  readonly labelledBy = signal<string | null>(null);

  /** Whether the surface has had the focus since it opened. */
  protected hadFocus = false;
  private ignoreContextRelease = false;
  private openedByHover = false;
  /** Whether the pointer has moved inside this menu since it opened. @internal */
  pointerMoved = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private openSubmenu: FuiMenu | null = null;

  /** Whether the menu is open (two-way bindable). */
  readonly open = model(false);

  /** Preferred position. Defaults to `'below-start'`, or `'after-top'` for submenus. */
  readonly positioning = input<FuiPositioning | undefined>(undefined);

  /** Opens the menu when the trigger is hovered. Always the case for submenus. */
  readonly openOnHover = input(false, { transform: booleanAttribute });

  /** Opens the menu at the pointer when the context menu of the trigger is requested. */
  readonly openOnContext = input(false, { transform: booleanAttribute });

  /** Milliseconds before a menu opens or closes by hovering. Defaults to `500`. */
  readonly hoverDelay = input(500, { transform: numberAttribute });

  /** Keeps the menu open when an item is clicked. Items can override it. */
  readonly persistOnItemClick = input(false, { transform: booleanAttribute });

  /** Closes the menu when the page is scrolled. Always the case with `openOnContext`. */
  readonly closeOnScroll = input(false, { transform: booleanAttribute });

  /**
   * Renders the menu inside this element instead of under `<body>`, so that it directly follows the
   * trigger in the DOM. Ignored for submenus. It is read when the menu opens for the first time, and
   * has no effect in browsers without the Popover API.
   */
  readonly inline = input(false, { transform: booleanAttribute });

  /**
   * Keeps a menu that opens on hover open while the pointer moves diagonally to it across other
   * items, until it rests for `timeout` milliseconds (`300` by default). Set it on each submenu.
   */
  readonly safeZone = input<FuiMenuSafeZone, FuiMenuSafeZone | string>(false, {
    transform: (value) => (typeof value === 'object' ? value : booleanAttribute(value)),
  });

  /** Aligns items without an icon with those that have one. */
  readonly hasIcons = input(false, { transform: booleanAttribute });

  /** Aligns items without a checkmark with checkbox and radio items. */
  readonly hasCheckmarks = input(false, { transform: booleanAttribute });

  /** Values of the checked checkbox and radio items by `name` (two-way bindable). */
  readonly checkedValues = model<FuiCheckedValues>({});

  /** Without a trigger, the menu opens at its own position in the page. */
  protected readonly origin = computed(
    () => this.contextPoint() ?? this.trigger() ?? this.hostElement,
  );
  private readonly resolvedPositioning = computed(
    () => this.positioning() ?? (this.isSubmenu ? 'after-top' : 'below-start'),
  );
  protected readonly positions = computed(() =>
    getConnectedPositions(this.resolvedPositioning(), 0, this.isRtl()),
  );
  protected readonly location = injectPopupLocation(
    computed(() => this.inline() && !this.isSubmenu),
  );
  /** `null` without a safe zone. */
  protected readonly safeZoneTimeout = computed(() => {
    const safeZone = this.safeZone();
    if (!safeZone || !(this.openOnHover() || this.isSubmenu)) {
      return null;
    }
    return (
      (typeof safeZone === 'object' ? safeZone.timeout : undefined) ?? DEFAULT_SAFE_ZONE_TIMEOUT
    );
  });
  private readonly connected = viewChild(CdkConnectedOverlay);
  protected readonly scrollStrategy = computed(() =>
    this.closeOnScroll() || this.openOnContext()
      ? createCloseScrollStrategy(this.injector)
      : createRepositionScrollStrategy(this.injector),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearTimer());
    this.restoreTargets.track(
      this.surface,
      () => this.trigger(),
      () => {
        if (this.hadFocus) {
          this.restoreTargets.resolve(this.trigger())?.focus({ preventScroll: true });
        }
      },
    );

    effect((onCleanup) => {
      const trigger = this.trigger();
      if (!trigger || !this.browser || this.safeZoneTimeout() === null) {
        return;
      }
      const onMouseMove = (event: MouseEvent) =>
        this.triggerPointer.set({ x: event.clientX, y: event.clientY });
      // Not a host listener, which every trigger would run change detection for.
      trigger.addEventListener('mousemove', onMouseMove);
      onCleanup(() => {
        trigger.removeEventListener('mousemove', onMouseMove);
        this.triggerPointer.set(null);
      });
    });

    // Runs before the list is rendered, also when the menu is opened with `[open]`.
    effect(() => {
      const trigger = this.openOnContext() ? null : this.trigger();
      if (this.open()) {
        if (trigger) {
          trigger.id ||= this.triggerId;
        }
        this.labelledBy.set(trigger?.id ?? null);
      }
    });

    afterRenderEffect(() => {
      const strategy = this.scrollStrategy();
      if (this.surface()) this.connected()?.overlayRef.updateScrollStrategy(strategy);
    });
    afterRenderEffect(() => {
      this.positions();
      if (this.surface()) this.connected()?.overlayRef.updatePosition();
    });
    afterRenderEffect((onCleanup) => {
      const surface = this.surface()?.nativeElement;
      if (!surface) {
        return;
      }
      this.hadFocus = false;
      this.pointerMoved = false;
      const onPointerMove = () => (this.pointerMoved = true);
      surface.addEventListener('mousemove', onPointerMove, { once: true });
      this.parent?.setOpenSubmenu(this);
      if (!this.openedByHover) {
        this.focusFirstItem();
      }
      onCleanup(() => {
        surface.removeEventListener('mousemove', onPointerMove);
        this.clearTimer();
        this.openedByHover = false;
        this.pointerMoved = false;
        this.contextPoint.set(null);
        this.ignoreContextRelease = false;
        this.parent?.unsetOpenSubmenu(this);
      });
    });
  }

  // --- Trigger -------------------------------------------------------------------------------

  /** @internal */
  registerTrigger(element: HTMLElement): void {
    this.trigger.set(element);
  }

  /** @internal */
  onTriggerClick(): void {
    if (this.openOnContext() || this.isTriggerDisabled()) {
      return;
    }
    if (this.open() && this.isSubmenu) {
      this.focusFirstItem();
    } else {
      this.setOpen(!this.open());
    }
  }

  /** @internal */
  onTriggerContextMenu(event: MouseEvent): void {
    if (this.openOnContext() && !this.isTriggerDisabled()) {
      event.preventDefault();
      this.ignoreContextRelease = true;
      this.contextPoint.set({ x: event.clientX, y: event.clientY });
      this.setOpen(true);
    }
  }

  /** @internal */
  onTriggerKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || this.openOnContext() || this.isTriggerDisabled()) {
      return;
    }
    const openKey = this.isSubmenu ? (this.isRtl() ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';
    if (event.key === openKey) {
      event.preventDefault();
      if (this.open()) {
        this.focusFirstItem();
      } else {
        this.setOpen(true);
      }
    } else if (event.key === 'Escape' && this.open() && !this.isSubmenu) {
      event.preventDefault();
      event.stopPropagation();
      this.setOpen(false);
    }
  }

  /** @internal */
  onTriggerMouseEnter(): void {
    if ((this.openOnHover() || this.isSubmenu) && !this.isTriggerDisabled()) {
      this.clearTimer();
      if (!this.open() && (!this.parent || this.parent.pointerMoved)) {
        this.scheduleOpenOnHover();
      }
    }
  }

  /** @internal */
  onTriggerMouseMove(): void {
    if (this.isSubmenu && !this.open() && !this.timer && !this.isTriggerDisabled()) {
      this.scheduleOpenOnHover();
    }
  }

  private scheduleOpenOnHover(): void {
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.openedByHover = true;
      this.setOpen(true);
    }, this.hoverDelay());
  }

  /** @internal */
  onTriggerMouseLeave(): void {
    this.triggerPointer.set(null);
    if (this.openOnHover() || this.isSubmenu) {
      this.scheduleClose();
    }
  }

  /** The pointer already rests on the trigger, so that it does not have to wait again. @internal */
  onOtherSafeZoneTimeout(): void {
    if (this.isSubmenu && !this.isTriggerDisabled()) {
      this.openedByHover = true;
      this.setOpen(true);
    }
  }

  // --- Surface -------------------------------------------------------------------------------

  /** Called when an item of this menu is hovered. @internal */
  onItemMouseEnter(item: HTMLElement): void {
    if (this.openSubmenu && this.openSubmenu.trigger() !== item) {
      this.openSubmenu.scheduleClose();
    }
  }

  /** Closes this menu and the ones it is nested in. @internal */
  closeAll(): void {
    const root = this.root();
    // Restore before an item opens a modal in the same render.
    if (this.surface()?.nativeElement.contains(this.document.activeElement))
      this.restoreTargets.resolve(root.trigger())?.focus({ preventScroll: true });
    root.setOpen(false);
  }

  protected onPositionChange({ connectionPair }: ConnectedOverlayPositionChange): void {
    this.placement.update((placement) => placement + 1);
    const surface = this.surface()?.nativeElement;
    if (surface) {
      surface.dataset['fuiSide'] = getPlacedSide(
        this.resolvedPositioning(),
        this.positions(),
        connectionPair,
      );
    }
  }

  /** Cancels closing while the pointer is in this menu or one of its submenus. */
  protected keepOpen(): void {
    this.clearTimer();
    this.parent?.keepOpen();
  }

  /** Closes the menu, and continues with the item that the safe zone has covered. */
  protected onSafeZoneTimeout(pointer: Point | null): void {
    this.setOpen(false);
    const item = pointer
      ? this.document
          .elementsFromPoint(pointer.x, pointer.y)
          .find((element): element is HTMLElement => element.matches(MENU_ITEM_SELECTOR))
      : undefined;
    if (item) {
      // Like when it is hovered, which browsers only notice after a while.
      item.focus({ preventScroll: true });
      item.dispatchEvent(new CustomEvent(SAFE_ZONE_TIMEOUT_EVENT));
    }
  }

  protected onSurfaceKeyDown(event: KeyboardEvent): void {
    // Escape and Tab can also belong to an IME composition in the surface.
    if (event.defaultPrevented || event.isComposing) {
      return;
    }
    const closeKey = this.isRtl() ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === 'Escape' || (this.isSubmenu && event.key === closeKey)) {
      // Keep Escape from also closing an enclosing dialog, popover, etc.
      event.preventDefault();
      event.stopPropagation();
      this.setOpen(false);
    } else if (event.key === 'Tab') {
      // Not prevented: the browser continues with the element next to the trigger.
      this.root().trigger()?.focus();
      this.closeAll();
    }
  }

  protected onOutsideClick(event: MouseEvent): void {
    const ignore = this.ignoreContextRelease;
    this.ignoreContextRelease = false;
    if (ignore && event.type === 'auxclick' && event.button === 2) return;
    const isOnTrigger = this.trigger()?.contains(event.target as Node) ?? false;
    if (!isOnTrigger || this.openOnContext()) {
      this.setOpen(false);
    }
  }

  private clearTimer(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
  }

  private setOpen(open: boolean): void {
    this.clearTimer();
    this.open.set(open);
  }

  private scheduleClose(): void {
    this.clearTimer();
    this.timer = setTimeout(() => this.setOpen(false), this.hoverDelay());
  }

  /** Closes the previous submenu when another one opens. @internal */
  setOpenSubmenu(submenu: FuiMenu): void {
    if (this.openSubmenu !== submenu) {
      this.openSubmenu?.setOpen(false);
      this.openSubmenu = submenu;
    }
  }

  /** @internal */
  unsetOpenSubmenu(submenu: FuiMenu): void {
    if (this.openSubmenu === submenu) {
      this.openSubmenu = null;
    }
  }

  private focusFirstItem(): void {
    this.surface()
      ?.nativeElement.querySelector<HTMLElement>(MENU_ITEM_SELECTOR)
      ?.focus({ preventScroll: true });
  }

  private root(): FuiMenu {
    return this.parent?.root() ?? this;
  }

  private isRtl(): boolean {
    return this.directionality.valueSignal() === 'rtl';
  }

  private isTriggerDisabled(): boolean {
    const trigger = this.trigger();
    return (
      trigger === null ||
      trigger.hasAttribute('disabled') ||
      trigger.getAttribute('aria-disabled') === 'true'
    );
  }
}

/**
 * Opens the enclosing {@link FuiMenu}. Apply it to a `<button>`, e.g. with `fuiMenuButton`, or to
 * a `<fui-menu-item>` for a submenu.
 */
@Directive({
  selector: '[fuiMenuTrigger]',
  host: {
    '[attr.aria-haspopup]': "menu.openOnContext() ? null : 'menu'",
    '[attr.aria-expanded]': 'menu.openOnContext() ? null : menu.open()',
    '(click)': 'menu.onTriggerClick()',
    '(contextmenu)': 'menu.onTriggerContextMenu($event)',
    '(keydown)': 'menu.onTriggerKeyDown($event)',
    '(mouseenter)': 'menu.onTriggerMouseEnter()',
    '(mouseleave)': 'menu.onTriggerMouseLeave()',
    [`(${SAFE_ZONE_TIMEOUT_EVENT})`]: 'menu.onOtherSafeZoneTimeout()',
  },
})
export class FuiMenuTrigger {
  /** @internal */
  readonly menu = inject(FuiMenu);

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    this.menu.registerTrigger(element);
    if (isPlatformBrowser(inject(PLATFORM_ID)) && this.menu.isSubmenu) {
      const onMouseMove = () => this.menu.onTriggerMouseMove();
      element.addEventListener('mousemove', onMouseMove);
      inject(DestroyRef).onDestroy(() => element.removeEventListener('mousemove', onMouseMove));
    }
  }
}
