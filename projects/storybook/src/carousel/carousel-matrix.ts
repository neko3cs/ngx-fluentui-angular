import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FuiCarousel,
  FuiCarouselAutoplayButton,
  FuiCarouselButton,
  FuiCarouselCard,
  FuiCarouselNav,
  FuiCarouselNavContainer,
  FuiCarouselSlider,
  FuiCarouselViewport,
} from '@neko3cs/ngx-fluentui-angular/carousel';
import { CAROUSEL_SLIDES } from './carousel-options';

@Component({
  selector: 'sb-carousel-matrix',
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
  templateUrl: './carousel-matrix.html',
})
export class CarouselMatrix {
  protected readonly slides = CAROUSEL_SLIDES;
  protected readonly inlineIndex = signal(0);
  protected readonly overlayIndex = signal(0);
}
