import { AriaDescriber, InputModalityDetector } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import {
  type OverlayRef,
  createFlexibleConnectedPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy,
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  HostAttributeToken,
  Injectable,
  Injector,
  PLATFORM_ID,
  type TemplateRef,
  afterRenderEffect,
  booleanAttribute,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  untracked,
} from '@angular/core';
import {
  FuiIdGenerator,
  type FuiPositioning,
  getConnectedPositions,
  placeArrow,
} from '@neko3cs/ngx-fluentui-angular/core';
import { bindFluentOverlayTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { FuiTooltipSurface } from './tooltip-surface';
import { FUI_TOOLTIP } from './tooltip-token';

/** Color variant for {@link FuiTooltip}, matching `@fluentui/react-components` v9. */
export type FuiTooltipAppearance = 'normal' | 'inverted';

/**
 * What the tooltip is to its trigger: its accessible name (`'label'`), a description, or something
 * that is already exposed to assistive technologies in another way (`'inaccessible'`).
 */
export type FuiTooltipRelationship = 'label' | 'description' | 'inaccessible';

const OFFSET = 4;
const ARROW_HEIGHT = 6;

/** Ensures that only one tooltip is visible at a time. */
@Injectable({ providedIn: 'root' })
class FuiVisibleTooltip {
  current: FuiTooltip | null = null;
}

/**
 * Fluent 2 Tooltip following `@fluentui/react-components` v9. Shows a text or template while its
 * host is hovered or focused; Escape hides it.
 *
 * Apply it to a focusable native element such as `<button fuiButton>` or `<a fuiLink>`:
 * `<button fuiButton iconOnly fuiTooltip="Delete" fuiTooltipRelationship="label">`.
 *
 * A text `'label'` becomes the `aria-label` of the host. A template can only be referenced while it
 * is visible, so also set `aria-label` on the host when a template is used as its label.
 */
@Directive({
  selector: '[fuiTooltip]',
  exportAs: 'fuiTooltip',
  host: {
    '(pointerenter)': 'scheduleShow()',
    '(pointerleave)': 'scheduleHide()',
    '(focusin)': 'onFocusIn()',
    '(focusout)': 'onFocusOut()',
  },
})
export class FuiTooltip {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly directionality = inject(Directionality);
  private readonly visibleTooltip = inject(FuiVisibleTooltip);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly staticAriaLabel = inject(new HostAttributeToken('aria-label'), {
    optional: true,
  });
  /** @internal */
  readonly surfaceId = inject(FuiIdGenerator).next('tooltip');

  private overlayRef: OverlayRef | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Set when the window loses the focus, whose return must not show the tooltip again. */
  private ignoreNextFocus = false;

  /** Text or template to show. Nothing is shown while it is empty. */
  readonly content = input.required<string | TemplateRef<unknown> | null | undefined>({
    alias: 'fuiTooltip',
  });

  /** What the tooltip is to its trigger. */
  readonly relationship = input.required<FuiTooltipRelationship>({
    alias: 'fuiTooltipRelationship',
  });

  /** Color. Defaults to `'normal'`. */
  readonly appearance = input<FuiTooltipAppearance>('normal', { alias: 'fuiTooltipAppearance' });

  /** Preferred position; flips when there is no space. Defaults to `'above'`. */
  readonly positioning = input<FuiPositioning>('above', { alias: 'fuiTooltipPositioning' });

  /** Shows an arrow pointing to the trigger. */
  readonly withArrow = input(false, {
    alias: 'fuiTooltipWithArrow',
    transform: booleanAttribute,
  });

  /** Milliseconds before showing. Skipped while another tooltip is visible. Defaults to `250`. */
  readonly showDelay = input(250, {
    alias: 'fuiTooltipShowDelay',
    transform: numberAttribute,
  });

  /** Milliseconds before hiding after the pointer has left. Defaults to `250`. */
  readonly hideDelay = input(250, {
    alias: 'fuiTooltipHideDelay',
    transform: numberAttribute,
  });

  /** Whether the tooltip is currently shown (two-way bindable via `[(fuiTooltipVisible)]`). */
  readonly visible = model(false, { alias: 'fuiTooltipVisible' });

  private readonly isOverlayOpen = signal(false);

  constructor() {
    const describer = inject(AriaDescriber);

    effect((onCleanup) => {
      const content = this.content();
      const relationship = this.relationship();
      if (!content || relationship === 'inaccessible') {
        return;
      }
      if (typeof content === 'string') {
        if (relationship === 'label') {
          this.hostElement.setAttribute('aria-label', content);
          onCleanup(() => this.restoreAriaLabel());
        } else if (this.isBrowser) {
          describer.describe(this.hostElement, content);
          onCleanup(() => describer.removeDescription(this.hostElement, content));
        }
      } else if (this.isOverlayOpen()) {
        const attribute = relationship === 'label' ? 'aria-labelledby' : 'aria-describedby';
        const previous = this.hostElement.getAttribute(attribute);
        const ids = relationship === 'label' || !previous ? [] : [previous];
        this.hostElement.setAttribute(attribute, [...ids, this.surfaceId].join(' '));
        onCleanup(() => {
          if (previous === null) {
            this.hostElement.removeAttribute(attribute);
          } else {
            this.hostElement.setAttribute(attribute, previous);
          }
        });
      }
    });

    afterRenderEffect(() => {
      const shouldShow = this.visible() && !!this.content();
      untracked(() => {
        if (shouldShow) {
          this.showOverlay();
        } else {
          this.hideOverlay();
        }
      });
    });

    effect(() => {
      if (!this.content()) {
        this.hide();
      }
    });

    inject(DestroyRef).onDestroy(() => {
      this.hideOverlay();
      this.overlayRef?.dispose();
    });
  }

  /** Shows the tooltip immediately. */
  show(): void {
    untracked(() => {
      if (!this.isBrowser || !this.content()) {
        return;
      }
      this.showOverlay();
      this.visible.set(true);
    });
  }
  private showOverlay(): void {
    clearTimeout(this.timer);
    if (!this.isBrowser || !this.content() || this.isOverlayOpen()) {
      return;
    }
    this.visibleTooltip.current?.hide();
    this.visibleTooltip.current = this;

    const isRtl = this.directionality.valueSignal() === 'rtl';
    const offset = OFFSET + (this.withArrow() ? ARROW_HEIGHT : 0);
    const strategy = createFlexibleConnectedPositionStrategy(this.injector, this.hostElement)
      .withPositions(getConnectedPositions(this.positioning(), offset, isRtl))
      .withFlexibleDimensions(false)
      .withPush(true)
      .withViewportMargin(4);
    strategy.positionChanges.subscribe(({ connectionPair }) => {
      const surface = this.overlayRef?.overlayElement.querySelector<HTMLElement>('.fui-tooltip');
      if (surface) {
        placeArrow(surface, this.hostElement.getBoundingClientRect(), connectionPair);
      }
    });

    this.overlayRef?.dispose();
    this.overlayRef = createOverlayRef(this.injector, {
      positionStrategy: strategy,
      scrollStrategy: createRepositionScrollStrategy(this.injector),
    });
    // Register the pane for CDK outside-click hit testing in parent overlays.
    this.overlayRef.outsidePointerEvents().subscribe();
    const injector = Injector.create({
      parent: this.injector,
      providers: [{ provide: FUI_TOOLTIP, useValue: this }],
    });
    this.overlayRef.attach(new ComponentPortal(FuiTooltipSurface, null, injector));
    bindFluentOverlayTheme(this.overlayRef, this.injector);
    this.document.addEventListener('keydown', this.onDocumentKeyDown, true);
    this.isOverlayOpen.set(true);
  }

  /** Hides the tooltip immediately. */
  hide(): void {
    untracked(() => {
      this.hideOverlay();
      this.visible.set(false);
    });
  }
  private hideOverlay(): void {
    clearTimeout(this.timer);
    if (this.visibleTooltip.current === this) {
      this.visibleTooltip.current = null;
      this.document.removeEventListener('keydown', this.onDocumentKeyDown, true);
      this.overlayRef?.detach();
      this.isOverlayOpen.set(false);
    }
  }

  /** @internal */
  keepOpen(): void {
    clearTimeout(this.timer);
  }

  /** @internal */
  scheduleHide(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hide(), this.hideDelay());
  }

  protected scheduleShow(): void {
    clearTimeout(this.timer);
    if (this.isBrowser && !this.isOverlayOpen()) {
      const delay = this.visibleTooltip.current ? 0 : this.showDelay();
      this.timer = setTimeout(() => this.show(), delay);
    }
  }

  private readonly modality = inject(InputModalityDetector);
  protected onFocusIn(): void {
    if (this.ignoreNextFocus || this.modality.mostRecentModality !== 'keyboard') {
      this.ignoreNextFocus = false;
      return;
    }
    this.scheduleShow();
  }

  protected onFocusOut(): void {
    this.ignoreNextFocus = this.hostElement.contains(this.document.activeElement);
    this.hide();
  }

  /** Runs in the capture phase so that Escape does not also close an enclosing dialog, etc. */
  private readonly onDocumentKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.hide();
    }
  };

  private restoreAriaLabel(): void {
    if (this.staticAriaLabel === null) {
      this.hostElement.removeAttribute('aria-label');
    } else {
      this.hostElement.setAttribute('aria-label', this.staticAriaLabel);
    }
  }
}
