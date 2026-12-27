import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import { FUI_CAROUSEL_CONTEXT, FUI_CAROUSEL_SLIDER_CONTEXT } from './carousel-context';

/**
 * Fluent 2 CarouselCard following `@fluentui/react-carousel` v9.
 *
 * Represents a single slide inside `FuiCarouselSlider`.
 */
@Component({
  selector: 'fui-carousel-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './carousel-card.html',
  host: {
    class: 'fui-carousel-card',
    role: 'tabpanel',
    '[class.fui-carousel-card--auto-size]': 'autoSize()',
    '[class.fui-carousel-card--elevated]': "carousel.appearance() === 'elevated'",
    '[class.fui-carousel-card--active]': 'visible()',
    '[attr.id]': 'resolvedId()',
    '[attr.tabindex]': 'cardFocus() ? 0 : null',
    '[attr.aria-hidden]': "!cardFocus() && !visible() ? 'true' : null",
    '[attr.inert]': "!cardFocus() && !visible() ? '' : null",
    '(pointerdown)': 'onPointerDown()',
    '(pointerup)': 'onPointerUp()',
    '(focusin)': 'onFocusIn($event)',
  },
})
export class FuiCarouselCard {
  /** @internal */
  protected readonly carousel = inject(FUI_CAROUSEL_CONTEXT);
  private readonly slider = inject(FUI_CAROUSEL_SLIDER_CONTEXT, { optional: true });
  private readonly idGenerator = inject(FuiIdGenerator);
  private readonly destroyRef = inject(DestroyRef);
  private readonly generatedId = this.idGenerator.next('fui-carousel-card');

  private isPointerFocus = false;

  /** Adapts card width to its content instead of taking 100% of the viewport. */
  readonly autoSize = input(false, { transform: booleanAttribute });

  /** Optional custom DOM ID for `aria-controls` linkage. */
  readonly id = input<string | undefined>(undefined);

  /** @internal */
  protected readonly resolvedId = computed(() => this.id() || this.generatedId);

  /** @internal */
  protected readonly cardFocus = computed(() => this.slider?.cardFocus() ?? false);

  /** @internal */
  protected readonly visible = computed(() => this.carousel.isCardVisible(this.resolvedId()));

  constructor() {
    let registeredId: string | null = null;
    effect(() => {
      const currentId = this.resolvedId();
      if (registeredId && registeredId !== currentId) {
        this.carousel.unregisterCard(registeredId);
      }
      this.carousel.registerCard(currentId);
      registeredId = currentId;
    });

    this.destroyRef.onDestroy(() => {
      if (registeredId) {
        this.carousel.unregisterCard(registeredId);
      }
    });
  }

  /** @internal */
  protected onPointerDown(): void {
    this.isPointerFocus = true;
  }

  /** @internal */
  protected onPointerUp(): void {
    this.isPointerFocus = false;
  }

  /** @internal */
  protected onFocusIn(event: FocusEvent): void {
    if (!this.isPointerFocus) {
      this.carousel.selectPageByCardId(this.resolvedId(), event);
    }
    this.isPointerFocus = false;
  }
}
