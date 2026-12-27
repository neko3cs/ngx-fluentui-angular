import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  FuiCarousel,
  type FuiCarouselAnnouncement,
  FuiCarouselAutoplayButton,
  FuiCarouselButton,
  FuiCarouselCard,
  FuiCarouselNav,
  FuiCarouselNavContainer,
  FuiCarouselSlider,
  FuiCarouselViewport,
} from '@neko3cs/ngx-fluentui-angular/carousel';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  selector: 'app-carousel-demo-page',
  templateUrl: './carousel-demo.page.html',
})
export class CarouselDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly basicIndex = signal(0);
  protected readonly autoplayIndex = signal(0);
  protected readonly autoplayChecked = signal(false);
  protected readonly groupedIndex = signal(0);

  protected readonly slides = [
    { id: '1', title: 'Fluent 2 Design', accent: 'var(--colorBrandBackground2)' },
    { id: '2', title: 'Zoneless Angular', accent: 'var(--colorPaletteTealBackground2)' },
    { id: '3', title: 'Accessible ARIA', accent: 'var(--colorPaletteRoyalBlueBackground2)' },
    { id: '4', title: 'SSR Ready', accent: 'var(--colorPaletteBerryBackground2)' },
  ];

  protected readonly announceSlide: FuiCarouselAnnouncement = (index, total) =>
    this.demoLocale.isJa() ? `スライド ${index + 1} / ${total}` : `Slide ${index + 1} of ${total}`;
}
