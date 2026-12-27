import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiTeachingPopover,
  FuiTeachingPopoverBody,
  FuiTeachingPopoverCarousel,
  FuiTeachingPopoverCarouselCard,
  FuiTeachingPopoverCarouselFooter,
  FuiTeachingPopoverCarouselNav,
  FuiTeachingPopoverCarouselPageCount,
  FuiTeachingPopoverFooter,
  FuiTeachingPopoverHeader,
  FuiTeachingPopoverSurface,
  FuiTeachingPopoverTitle,
  FuiTeachingPopoverTrigger,
} from '@neko3cs/ngx-fluentui-angular/teaching-popover';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuiButton,
    FuiTeachingPopover,
    FuiTeachingPopoverTrigger,
    FuiTeachingPopoverSurface,
    FuiTeachingPopoverHeader,
    FuiTeachingPopoverTitle,
    FuiTeachingPopoverBody,
    FuiTeachingPopoverFooter,
    FuiTeachingPopoverCarousel,
    FuiTeachingPopoverCarouselCard,
    FuiTeachingPopoverCarouselFooter,
    FuiTeachingPopoverCarouselNav,
    FuiTeachingPopoverCarouselPageCount,
  ],
  selector: 'app-teaching-popover-demo-page',
  templateUrl: './teaching-popover-demo.page.html',
})
export class TeachingPopoverDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly basicOpen = signal(false);
  protected readonly brandOpen = signal(false);
  protected readonly carouselOpen = signal(false);
  protected readonly carouselStep = signal<string | undefined>('1');
  protected readonly pageCountOpen = signal(false);
  protected readonly pageCountStep = signal<string | undefined>('1');
}
