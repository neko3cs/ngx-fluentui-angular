import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { FUI_CAROUSEL_CONTEXT, FUI_CAROUSEL_NAV_CONTEXT } from './carousel-context';

/**
 * Fluent 2 CarouselNavButton following `@fluentui/react-carousel` v9.
 *
 * Pagination indicator button (`role="tab"`) selecting a specific page index.
 */
@Component({
  selector: 'button[fuiCarouselNavButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './carousel-nav-button.html',
  host: {
    class: 'fui-carousel-nav-button',
    type: 'button',
    role: 'tab',
    '[class.fui-carousel-nav-button--selected]': 'selected()',
    '[class.fui-carousel-nav-button--brand]': "appearance() === 'brand'",
    '[attr.aria-selected]': "selected() ? 'true' : 'false'",
    '[attr.aria-controls]': 'controls() || null',
    '[attr.tabindex]': 'selected() ? 0 : -1',
    '(click)': 'onClick($event)',
  },
})
export class FuiCarouselNavButton {
  private readonly carousel = inject(FUI_CAROUSEL_CONTEXT);
  private readonly nav = inject(FUI_CAROUSEL_NAV_CONTEXT, { optional: true });

  /** Zero-based page index controlled by this button. */
  readonly index = input.required<number, number | string>({ transform: numberAttribute });

  /** @internal */
  protected readonly selected = computed(() => this.carousel.activeIndex() === this.index());

  /** @internal */
  protected readonly appearance = computed(() => this.nav?.appearance() ?? 'default');

  /** @internal */
  protected readonly controls = computed(() => this.carousel.getSlideIdsForPage(this.index()));

  /** @internal */
  protected onClick(event: MouseEvent): void {
    if (event.defaultPrevented) {
      return;
    }
    this.carousel.selectPageByIndex(this.index(), 'click', event);
    this.carousel.resetAutoplay();
  }
}
