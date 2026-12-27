import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { FUI_CAROUSEL_CONTEXT } from './carousel-context';

/**
 * Fluent 2 CarouselNavImageButton following `@fluentui/react-carousel` v9.
 *
 * Thumbnail image pagination button (`role="tab"`) selecting a specific page index.
 */
@Component({
  selector: 'button[fuiCarouselNavImageButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './carousel-nav-image-button.html',
  host: {
    class: 'fui-carousel-nav-image-button',
    type: 'button',
    role: 'tab',
    '[class.fui-carousel-nav-image-button--selected]': 'selected()',
    '[attr.aria-selected]': "selected() ? 'true' : 'false'",
    '[attr.aria-controls]': 'controls() || null',
    '[attr.tabindex]': 'selected() ? 0 : -1',
    '(click)': 'onClick($event)',
  },
})
export class FuiCarouselNavImageButton {
  private readonly carousel = inject(FUI_CAROUSEL_CONTEXT);

  /** Zero-based page index controlled by this thumbnail button. */
  readonly index = input.required<number, number | string>({ transform: numberAttribute });

  /** Thumbnail image URL. */
  readonly src = input.required<string>();

  /** Accessible alternative text for the thumbnail image. */
  readonly alt = input('');

  /** @internal */
  protected readonly selected = computed(() => this.carousel.activeIndex() === this.index());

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
