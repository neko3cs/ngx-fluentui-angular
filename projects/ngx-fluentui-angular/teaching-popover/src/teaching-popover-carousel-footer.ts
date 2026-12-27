import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { FuiTeachingPopoverCarouselFooterButton } from './teaching-popover-carousel-footer-button';
import type { FuiTeachingPopoverCarouselFooterLayout } from './teaching-popover-context';

/**
 * Fluent 2 TeachingPopoverCarouselFooter following `@fluentui/react-teaching-popover` v9.
 *
 * Arranges previous/next step buttons with `initialStepText` / `finalStepText` boundary labels
 * alongside a projected `FuiTeachingPopoverCarouselNav` or `FuiTeachingPopoverCarouselPageCount`.
 */
@Component({
  selector: 'fui-teaching-popover-carousel-footer',
  imports: [FuiTeachingPopoverCarouselFooterButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './teaching-popover-carousel-footer.html',
  host: {
    class: 'fui-teaching-popover-carousel-footer',
    '[class.fui-teaching-popover-carousel-footer--centered]': "layout() === 'centered'",
    '[class.fui-teaching-popover-carousel-footer--right-aligned]': "layout() === 'right-aligned'",
  },
})
export class FuiTeachingPopoverCarouselFooter {
  /** Footer layout (`'centered' | 'right-aligned'`). Defaults to `'centered'`. */
  readonly layout = input<FuiTeachingPopoverCarouselFooterLayout>('centered');

  /** Label displayed on the previous button on the first step (clicking closes the popover). */
  readonly initialStepText = input('Close');

  /** Label displayed on the next button on the final step (clicking finishes & closes the popover). */
  readonly finalStepText = input('Finish');

  /** Label displayed on the previous button on intermediate/final steps. Defaults to `'Previous'`. */
  readonly previousText = input('Previous');

  /** Label displayed on the next button on initial/intermediate steps. Defaults to `'Next'`. */
  readonly nextText = input('Next');
}
