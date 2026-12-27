import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import type { FuiCarouselNavContainerLayout } from './carousel-context';

/**
 * Fluent 2 CarouselNavContainer following `@fluentui/react-carousel` v9.
 *
 * Positions prev/next buttons, pagination dots (`FuiCarouselNav`), and autoplay controls
 * using one of the 5 Fluent 2 layouts (`inline`, `inline-wide`, `overlay`, `overlay-wide`, `overlay-expanded`).
 */
@Component({
  selector: 'fui-carousel-nav-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './carousel-nav-container.html',
  host: {
    class: 'fui-carousel-nav-container',
    '[class.fui-carousel-nav-container--inline]': "layout() === 'inline'",
    '[class.fui-carousel-nav-container--inline-wide]': "layout() === 'inline-wide'",
    '[class.fui-carousel-nav-container--overlay]': "layout() === 'overlay'",
    '[class.fui-carousel-nav-container--overlay-wide]': "layout() === 'overlay-wide'",
    '[class.fui-carousel-nav-container--overlay-expanded]': "layout() === 'overlay-expanded'",
  },
})
export class FuiCarouselNavContainer {
  /** Navigation bar layout relative to the viewport. Defaults to `'inline'`. */
  readonly layout = input<FuiCarouselNavContainerLayout>('inline');
}
