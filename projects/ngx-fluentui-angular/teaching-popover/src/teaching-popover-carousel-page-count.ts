import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT } from './teaching-popover-context';

/**
 * Fluent 2 TeachingPopoverCarouselPageCount following `@fluentui/react-teaching-popover` v9.
 *
 * Displays the current 1-based step number and total step count (e.g. `1 of 3`).
 */
@Component({
  selector: 'fui-teaching-popover-carousel-page-count',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './teaching-popover-carousel-page-count.html',
  host: {
    class: 'fui-teaching-popover-carousel-page-count',
  },
})
export class FuiTeachingPopoverCarouselPageCount {
  private readonly carousel = inject(FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT);

  /** Custom formatter receiving 1-based `currentPage` and `totalPages`. Defaults to `"{current} of {total}"`. */
  readonly renderCount = input<(currentPage: number, totalPages: number) => string>(
    (current, total) => `${current} of ${total}`,
  );

  /** @internal */
  protected readonly formattedCount = computed(() => {
    const total = this.carousel.totalPages();
    const current = total > 0 ? this.carousel.activeIndex() + 1 : 0;
    return this.renderCount()(current, total);
  });
}
