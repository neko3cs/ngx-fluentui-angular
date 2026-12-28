import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  type FuiPositioning,
  FuiTooltip,
  type FuiTooltipAppearance,
  type FuiTooltipRelationship,
} from '@neko3cs/ngx-fluentui-angular/tooltip';

@Component({
  selector: 'sb-tooltip-playground',
  imports: [FuiButton, FuiTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tooltip-playground.html',
})
export class TooltipPlayground {
  readonly content = input('Example tooltip');
  readonly appearance = input<FuiTooltipAppearance>('normal');
  readonly relationship = input<FuiTooltipRelationship>('description');
  readonly positioning = input<FuiPositioning>('above');
  readonly withArrow = input(false);
}
