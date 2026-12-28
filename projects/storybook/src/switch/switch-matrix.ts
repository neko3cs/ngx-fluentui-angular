import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiSwitch } from '@neko3cs/ngx-fluentui-angular/switch';
import { SWITCH_LABEL_POSITIONS, SWITCH_STATES } from './switch-options';

@Component({
  selector: 'sb-switch-matrix',
  imports: [FuiSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './switch-matrix.html',
})
export class SwitchMatrix {
  protected readonly labelPositions = SWITCH_LABEL_POSITIONS;
  protected readonly states = SWITCH_STATES;
}
