import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FuiSwitch, type FuiSwitchLabelPosition } from '@neko3cs/ngx-fluentui-angular/switch';

@Component({
  selector: 'sb-switch-playground',
  imports: [FuiSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './switch-playground.html',
})
export class SwitchPlayground {
  readonly label = input('Switch');
  readonly labelPosition = input<FuiSwitchLabelPosition>('after');
  readonly disabled = input(false);
}
