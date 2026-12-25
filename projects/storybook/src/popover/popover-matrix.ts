import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiPopover,
  FuiPopoverSurface,
  FuiPopoverTrigger,
} from '@neko3cs/ngx-fluentui-angular/popover';
import { POPOVER_APPEARANCES, POPOVER_SIZES } from './popover-options';

@Component({
  selector: 'sb-popover-matrix',
  imports: [FuiButton, FuiPopover, FuiPopoverSurface, FuiPopoverTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './popover-matrix.html',
})
export class PopoverMatrix {
  protected readonly appearances = POPOVER_APPEARANCES;
  protected readonly sizes = POPOVER_SIZES;
}
