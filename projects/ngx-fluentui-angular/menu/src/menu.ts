import { Directionality } from '@angular/cdk/bidi';
import {
  CdkConnectedOverlay,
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
} from '@neko3cs/ngx-fluentui-angular/core';
import { FluentOverlayTheme } from '@neko3cs/ngx-fluentui-angular/theme';

/** Values of the checked checkbox and radio items by their `name`. */
export type FuiCheckedValues = Readonly<Record<string, readonly string[]>>;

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
  imports: [CdkConnectedOverlay, FluentOverlayTheme, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './menu.css',
  templateUrl: './menu.html',
})
export class FuiMenu {
  protected readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly directionality = inject(Directionality);
  private readonly triggerId = inject(FuiIdGenerator).next('menu-trigger');
  private readonly parent = inject(MENU_LIST_OWNER, { optional: true });
  protected readonly content = contentChild(FuiMenuPopover);
  private readonly surface = viewChild<ElementRef<HTMLElement>>('surface');

  /** Whether this menu is nested in another one. @internal */
  readonly isSubmenu = this.parent !== null;
  private readonly trigger = signal<HTMLElement | null>(null);
  private readonly contextPoint = signal<{ x: number; y: number } | null>(null);
  /** ID of the trigger, which names the list. @internal */
  readonly labelledBy = signal<string | null>(null);

  /** Whether the surface has had the focus since it opened. */
  protected hadFocus = false;
  private ignoreContextRelease = false;
  private openedByHover = false;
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
  protected readonly positions = computed(() =>
    getConnectedPositions(
      this.positioning() ?? (this.isSubmenu ? 'after-top' : 'below-start'),
      0,
      this.isRtl(),
    ),
  );
  private readonly connected = viewChild(CdkConnectedOverlay);
  protected readonly scrollStrategy = computed(() =>
    this.closeOnScroll() || this.openOnContext()
      ? createCloseScrollStrategy(this.injector)
      : createRepositionScrollStrategy(this.injector),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    inject(FuiRestoreTargets).track(
      this.surface,
      () => this.trigger(),
      () => {
        if (this.hadFocus) {
          this.trigger()?.focus({ preventScroll: true });
        }
      },
    );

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
    afterRenderEffect((onCleanup) => {
      const surface = this.surface()?.nativeElement;
      if (!surface) {
        return;
      }
      this.hadFocus = false;
      this.parent?.setOpenSubmenu(this);
      if (!this.openedByHover) {
        this.focusFirstItem();
      }
      onCleanup(() => {
        clearTimeout(this.timer);
        this.openedByHover = false;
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
      clearTimeout(this.timer);
      if (!this.open()) {
        this.timer = setTimeout(() => {
          this.openedByHover = true;
          this.setOpen(true);
        }, this.hoverDelay());
      }
    }
  }

  /** @internal */
  onTriggerMouseLeave(): void {
    if (this.openOnHover() || this.isSubmenu) {
      this.scheduleClose();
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
      root.trigger()?.focus({ preventScroll: true });
    root.setOpen(false);
  }

  /** Cancels closing while the pointer is in this menu or one of its submenus. */
  protected keepOpen(): void {
    clearTimeout(this.timer);
    this.parent?.keepOpen();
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

  private setOpen(open: boolean): void {
    clearTimeout(this.timer);
    this.open.set(open);
  }

  private scheduleClose(): void {
    clearTimeout(this.timer);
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
  },
})
export class FuiMenuTrigger {
  /** @internal */
  readonly menu = inject(FuiMenu);

  constructor() {
    this.menu.registerTrigger(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
  }
}
