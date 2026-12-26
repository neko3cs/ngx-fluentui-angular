import { FocusTrapFactory, InteractivityChecker } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import {
  CdkConnectedOverlay,
  type ConnectedOverlayPositionChange,
  createCloseScrollStrategy,
  createRepositionScrollStrategy,
} from '@angular/cdk/overlay';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  forwardRef,
  inject,
  PLATFORM_ID,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import {
  type FuiPositioning,
  FuiRestoreTargets,
  getConnectedPositions,
  getPlacedSide,
  getTabbableElements,
  injectPopupLocation,
  placeArrow,
} from '@neko3cs/ngx-fluentui-angular/core';
import {
  FLUENT_OVERLAY_PARENT,
  type FluentOverlayParent,
  FluentOverlayTheme,
} from '@neko3cs/ngx-fluentui-angular/theme';

/** Color variant for {@link FuiPopover}, matching `@fluentui/react-components` v9. */
export type FuiPopoverAppearance = 'normal' | 'inverted' | 'brand';

/** Size variant (padding and arrow size) for {@link FuiPopover}. */
export type FuiPopoverSize = 'small' | 'medium' | 'large';

/**
 * Content of {@link FuiPopover}, rendered while it is open:
 * `<ng-template fuiPopoverSurface aria-label="Details">...</ng-template>`.
 */
@Directive({
  selector: 'ng-template[fuiPopoverSurface]',
  // Provided here rather than by the popover, to leave out overlays of the trigger.
  providers: [{ provide: FLUENT_OVERLAY_PARENT, useExisting: forwardRef(() => FuiPopover) }],
})
export class FuiPopoverSurface {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);

  /** Accessible name of the surface. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  /** ID of the element that names the surface. */
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
}

/**
 * Fluent 2 Popover following `@fluentui/react-components` v9. Contains a `[fuiPopoverTrigger]`
 * button and an `<ng-template fuiPopoverSurface>`.
 *
 * The first focusable element of the surface is focused when it opens (except by hovering), and the
 * trigger when it closes. Escape and clicks outside close it. With `trapFocus`, the surface is a
 * modal dialog that keeps the focus; otherwise Tab moves on to the element after the trigger.
 *
 * With `openOnHover`, it also closes when the pointer leaves, but not while an overlay of its
 * content (e.g. a dropdown or dialog) is open.
 */
@Component({
  selector: 'fui-popover',
  imports: [CdkConnectedOverlay, FluentOverlayTheme, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['../../core/src/arrow.css', '../../core/src/slide.css', './popover.css'],
  templateUrl: './popover.html',
})
export class FuiPopover implements FluentOverlayParent {
  protected readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly directionality = inject(Directionality);
  private readonly interactivity = inject(InteractivityChecker);
  private readonly trigger = contentChild<FuiPopoverTrigger>(
    forwardRef(() => FuiPopoverTrigger),
    { descendants: true },
  );
  protected readonly content = contentChild(FuiPopoverSurface);
  private readonly surface = viewChild<ElementRef<HTMLElement>>('surface');

  /** Whether the surface has had the focus since it opened. */
  protected hadFocus = false;
  private openedByHover = false;
  private leaveTimer: ReturnType<typeof setTimeout> | undefined;
  /** Whether the pointer is no longer over the trigger or surface after it entered them. */
  private isLeft = false;
  private openChildOverlays = 0;
  private readonly contextPoint = signal<{ x: number; y: number } | null>(null);

  /** Whether the popover is open (two-way bindable). */
  readonly open = model(false);

  /** Preferred position; flips when there is no space. Defaults to `'above'`. */
  readonly positioning = input<FuiPositioning>('above');

  /** Element to position the popover at. Defaults to the trigger. */
  readonly target = input<HTMLElement | ElementRef<HTMLElement> | undefined>(undefined);

  /** Places the popover over the target instead of next to it. */
  readonly coverTarget = input(false, { transform: booleanAttribute });

  /**
   * Renders the surface inside this element instead of under `<body>`, so that it directly follows
   * the trigger in the DOM. It is read when the popover opens for the first time, and has no effect
   * in browsers without the Popover API.
   */
  readonly inline = input(false, { transform: booleanAttribute });

  /** Shows an arrow pointing to the target. Ignored with `coverTarget`. */
  readonly withArrow = input(false, { transform: booleanAttribute });

  /** Keeps the focus in the surface and exposes it as a modal dialog. */
  readonly trapFocus = input(false, { transform: booleanAttribute });

  /** Color. Defaults to `'normal'`. */
  readonly appearance = input<FuiPopoverAppearance>('normal');

  /** Size. Defaults to `'medium'`. */
  readonly size = input<FuiPopoverSize>('medium');

  /** Opens the popover when the trigger is hovered. */
  readonly openOnHover = input(false, { transform: booleanAttribute });

  /** Opens the popover at the pointer when the context menu of the trigger is requested. */
  readonly openOnContext = input(false, { transform: booleanAttribute });

  /** Milliseconds before a hovered popover closes when the pointer leaves. Defaults to `500`. */
  readonly mouseLeaveDelay = input(500, { transform: numberAttribute });

  /** Closes the popover when the page is scrolled. Always the case with `openOnContext`. */
  readonly closeOnScroll = input(false, { transform: booleanAttribute });

  /** Without a target or trigger, the popover opens at its own position in the page. */
  protected readonly origin = computed(() => {
    const target = this.target();
    const element = target instanceof ElementRef ? target.nativeElement : target;
    return this.contextPoint() ?? element ?? this.trigger()?.element ?? this.hostElement;
  });
  protected readonly location = injectPopupLocation(this.inline);
  protected readonly showArrow = computed(() => this.withArrow() && !this.coverTarget());
  protected readonly positions = computed(() =>
    getConnectedPositions(
      this.positioning(),
      this.showArrow() ? (this.size() === 'small' ? 6 : 8) : 0,
      this.directionality.valueSignal() === 'rtl',
      this.coverTarget(),
    ),
  );
  private readonly connected = viewChild(CdkConnectedOverlay);
  protected readonly scrollStrategy = computed(() =>
    this.closeOnScroll() || this.openOnContext()
      ? createCloseScrollStrategy(this.injector)
      : createRepositionScrollStrategy(this.injector),
  );

  constructor() {
    const focusTraps = inject(FocusTrapFactory);
    const restoreTargets = inject(FuiRestoreTargets);
    inject(DestroyRef).onDestroy(() => clearTimeout(this.leaveTimer));
    restoreTargets.track(
      this.surface,
      () => this.trigger()?.element ?? null,
      () => {
        if (this.hadFocus) {
          restoreTargets.resolve(this.trigger()?.element ?? null)?.focus({ preventScroll: true });
        }
      },
    );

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
      const trapFocus = this.trapFocus();
      const trap = trapFocus ? focusTraps.create(surface) : null;
      // Not simply `false`, because this also runs when `trapFocus` changes.
      this.hadFocus = surface.contains(surface.ownerDocument.activeElement);
      if (!this.openedByHover) {
        const first = this.tabbableElements()[0] ?? (trapFocus ? surface : null);
        first?.focus({ preventScroll: true });
      }
      onCleanup(() => {
        trap?.destroy();
        this.contextPoint.set(null);
        this.openedByHover = false;
        this.isLeft = false;
      });
    });
  }

  // --- Trigger -------------------------------------------------------------------------------

  /** @internal */
  onTriggerClick(): void {
    if (this.openOnContext()) {
      return;
    }
    clearTimeout(this.leaveTimer);
    this.open.update((open) => !open);
  }

  /** @internal */
  onTriggerContextMenu(event: MouseEvent): void {
    if (this.openOnContext()) {
      event.preventDefault();
      this.contextPoint.set({ x: event.clientX, y: event.clientY });
      this.open.set(true);
    }
  }

  /** @internal */
  onTriggerKeyDown(event: KeyboardEvent): void {
    if (!this.open() || event.defaultPrevented) {
      return;
    }
    if (event.key === 'Escape') {
      this.closeWithEscape(event);
    } else if (event.key === 'Tab' && !event.shiftKey) {
      // The surface may be rendered at the end of the document, so continue with it explicitly.
      const first = this.tabbableElements()[0];
      if (first) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  /** @internal */
  onMouseEnter(): void {
    clearTimeout(this.leaveTimer);
    this.isLeft = false;
    if (this.openOnHover() && !this.open()) {
      this.openedByHover = true;
      this.open.set(true);
    }
  }

  /** @internal */
  onMouseLeave(): void {
    clearTimeout(this.leaveTimer);
    if (this.openOnHover()) {
      this.isLeft = true;
      this.leaveTimer = setTimeout(() => {
        if (this.openChildOverlays === 0) {
          this.open.set(false);
        }
      }, this.mouseLeaveDelay());
    }
  }

  /** @internal */
  addChildOverlay(): () => void {
    this.openChildOverlays++;
    return () => {
      this.openChildOverlays--;
      if (this.isLeft && this.open()) {
        this.onMouseLeave();
      }
    };
  }

  // --- Surface -------------------------------------------------------------------------------

  protected onSurfaceKeyDown(event: KeyboardEvent): void {
    // Escape and Tab can also belong to an IME composition in the surface.
    if (event.defaultPrevented || event.isComposing) {
      return;
    }
    if (event.key === 'Escape') {
      this.closeWithEscape(event);
    } else if (event.key === 'Tab' && !this.trapFocus()) {
      const tabbable = this.tabbableElements();
      const trigger = this.trigger()?.element;
      if (event.shiftKey && (event.target === tabbable[0] || tabbable.length === 0)) {
        event.preventDefault();
        trigger?.focus();
      } else if (!event.shiftKey && (event.target === tabbable.at(-1) || tabbable.length === 0)) {
        // Not prevented: the browser continues with the element after the trigger, or after the
        // surface if it is in the same place.
        if (!this.isInline()) {
          trigger?.focus();
        }
        this.open.set(false);
      }
    }
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (!this.trigger()?.element.contains(event.target as Node)) {
      this.open.set(false);
    }
  }

  protected onPositionChange({ connectionPair }: ConnectedOverlayPositionChange): void {
    const surface = this.surface()?.nativeElement;
    const origin = this.origin();
    if (surface) {
      const rect =
        origin instanceof Element
          ? origin.getBoundingClientRect()
          : { left: origin.x, top: origin.y, width: 0, height: 0 };
      placeArrow(surface, rect, connectionPair);
      surface.dataset['fuiSide'] = getPlacedSide(
        this.positioning(),
        this.positions(),
        connectionPair,
      );
    }
  }

  /** Whether the surface is actually rendered inside this element. */
  private isInline(): boolean {
    return this.hostElement.contains(this.surface()?.nativeElement ?? null);
  }

  private closeWithEscape(event: KeyboardEvent): void {
    // Keep Escape from also closing an enclosing dialog, popover, etc.
    event.preventDefault();
    event.stopPropagation();
    this.open.set(false);
  }

  private tabbableElements(): HTMLElement[] {
    const surface = this.surface()?.nativeElement;
    return surface ? getTabbableElements(surface, this.interactivity) : [];
  }
}

/** Opens the enclosing {@link FuiPopover}. Apply it to a `<button>`, e.g. with `fuiButton`. */
@Directive({
  selector: '[fuiPopoverTrigger]',
  host: {
    '[attr.aria-expanded]': 'popover.open()',
    '(click)': 'popover.onTriggerClick()',
    '(contextmenu)': 'popover.onTriggerContextMenu($event)',
    '(keydown)': 'popover.onTriggerKeyDown($event)',
    '(mouseenter)': 'popover.onMouseEnter()',
    '(mouseleave)': 'popover.onMouseLeave()',
  },
})
export class FuiPopoverTrigger {
  protected readonly popover = inject(FuiPopover);
  /** @internal */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
}
