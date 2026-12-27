import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiTeachingPopover,
  FuiTeachingPopoverBody,
  FuiTeachingPopoverCarousel,
  FuiTeachingPopoverCarouselCard,
  FuiTeachingPopoverCarouselFooter,
  FuiTeachingPopoverCarouselNav,
  FuiTeachingPopoverFooter,
  FuiTeachingPopoverHeader,
  FuiTeachingPopoverSurface,
  FuiTeachingPopoverTitle,
  FuiTeachingPopoverTrigger,
} from '@neko3cs/ngx-fluentui-angular/teaching-popover';

@Component({
  selector: 'sb-teaching-popover-matrix',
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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './teaching-popover-matrix.html',
})
export class TeachingPopoverMatrix {}
