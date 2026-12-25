import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiPopover,
  type FuiPopoverAppearance,
  type FuiPopoverSize,
  FuiPopoverSurface,
  FuiPopoverTrigger,
  type FuiPositioning,
} from '@neko3cs/ngx-fluentui-angular/popover';

@Component({
  selector: 'sb-popover-playground',
  imports: [FuiButton, FuiPopover, FuiPopoverSurface, FuiPopoverTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './popover-playground.html',
})
export class PopoverPlayground {
  readonly positioning = input<FuiPositioning>('above');
  readonly coverTarget = input(false);
  readonly inline = input(false);
  readonly withArrow = input(false);
  readonly trapFocus = input(false);
  readonly openOnHover = input(false);
  readonly appearance = input<FuiPopoverAppearance>('normal');
  readonly size = input<FuiPopoverSize>('medium');
}
