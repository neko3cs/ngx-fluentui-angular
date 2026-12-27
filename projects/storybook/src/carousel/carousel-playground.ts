import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import {
  FuiCarousel,
  type FuiCarouselAppearance,
  FuiCarouselAutoplayButton,
  FuiCarouselButton,
  FuiCarouselCard,
  FuiCarouselNav,
  type FuiCarouselNavAppearance,
  FuiCarouselNavContainer,
  type FuiCarouselNavContainerLayout,
  FuiCarouselSlider,
  FuiCarouselViewport,
} from '@neko3cs/ngx-fluentui-angular/carousel';
import { CAROUSEL_SLIDES } from './carousel-options';

@Component({
  selector: 'sb-carousel-playground',
  imports: [
    FuiCarousel,
    FuiCarouselViewport,
    FuiCarouselSlider,
    FuiCarouselCard,
    FuiCarouselNavContainer,
    FuiCarouselNav,
    FuiCarouselButton,
    FuiCarouselAutoplayButton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './carousel-playground.html',
})
export class CarouselPlayground {
  readonly appearance = input<FuiCarouselAppearance>('flat');
  readonly layout = input<FuiCarouselNavContainerLayout>('inline');
  readonly navAppearance = input<FuiCarouselNavAppearance>('default');
  readonly circular = input(true);
  readonly draggable = input(false);

  protected readonly slides = CAROUSEL_SLIDES;
  protected readonly activeIndex = signal(0);
}
