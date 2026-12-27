import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiTeachingPopover,
  type FuiTeachingPopoverAppearance,
  FuiTeachingPopoverBody,
  FuiTeachingPopoverFooter,
  type FuiTeachingPopoverFooterLayout,
  FuiTeachingPopoverHeader,
  type FuiTeachingPopoverMediaLength,
  FuiTeachingPopoverSurface,
  FuiTeachingPopoverTitle,
  FuiTeachingPopoverTrigger,
} from '@neko3cs/ngx-fluentui-angular/teaching-popover';

@Component({
  selector: 'sb-teaching-popover-playground',
  imports: [
    FuiButton,
    FuiTeachingPopover,
    FuiTeachingPopoverTrigger,
    FuiTeachingPopoverSurface,
    FuiTeachingPopoverHeader,
    FuiTeachingPopoverTitle,
    FuiTeachingPopoverBody,
    FuiTeachingPopoverFooter,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './teaching-popover-playground.html',
})
export class TeachingPopoverPlayground {
  readonly appearance = input<FuiTeachingPopoverAppearance>('normal');
  readonly mediaLength = input<FuiTeachingPopoverMediaLength>('medium');
  readonly footerLayout = input<FuiTeachingPopoverFooterLayout>('horizontal');
  readonly withArrow = input(true);
}
