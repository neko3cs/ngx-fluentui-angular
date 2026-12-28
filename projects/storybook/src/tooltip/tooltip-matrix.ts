import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiTooltip } from '@neko3cs/ngx-fluentui-angular/tooltip';
import { TOOLTIP_APPEARANCES, TOOLTIP_MATRIX_POSITIONS } from './tooltip-options';

@Component({
  selector: 'sb-tooltip-matrix',
  imports: [FuiButton, FuiTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tooltip-matrix.html',
})
export class TooltipMatrix {
  protected readonly appearances = TOOLTIP_APPEARANCES;
  protected readonly positions = TOOLTIP_MATRIX_POSITIONS;
  protected readonly arrows = [false, true] as const;
}
