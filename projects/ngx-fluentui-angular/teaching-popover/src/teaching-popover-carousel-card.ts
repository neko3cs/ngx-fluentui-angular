import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
} from '@angular/core';
import { FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT } from './teaching-popover-context';

/**
 * Fluent 2 TeachingPopoverCarouselCard following `@fluentui/react-teaching-popover` v9.
 *
 * Represents a single step inside a `FuiTeachingPopoverCarousel`.
 */
@Component({
  selector: 'fui-teaching-popover-carousel-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './teaching-popover-carousel-card.html',
  host: {
    class: 'fui-teaching-popover-carousel-card',
    role: 'tabpanel',
    '[hidden]': '!active()',
    '[attr.aria-hidden]': "!active() ? 'true' : null",
    '[attr.inert]': "!active() ? '' : null",
  },
})
export class FuiTeachingPopoverCarouselCard {
  private readonly carousel = inject(FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT);
  private readonly destroyRef = inject(DestroyRef);

  /** Unique step value identifying this card within the carousel. */
  readonly value = input.required<string>();

  /** @internal */
  protected readonly active = computed(() => this.carousel.activeValue() === this.value());

  constructor() {
    let registeredValue: string | null = null;
    afterRenderEffect(() => {
      const current = this.value();
      if (registeredValue && registeredValue !== current) {
        this.carousel.unregisterCard(registeredValue);
      }
      this.carousel.registerCard(current);
      registeredValue = current;
    });

    this.destroyRef.onDestroy(() => {
      if (registeredValue) {
        this.carousel.unregisterCard(registeredValue);
      }
    });
  }
}
