import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiSpinButton,
  type FuiSpinButtonAppearance,
  type FuiSpinButtonSize,
} from '@neko3cs/ngx-fluentui-angular/spinbutton';

@Component({
  selector: 'sb-spinbutton-playground',
  imports: [FuiSpinButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './spinbutton-playground.html',
})
export class SpinButtonPlayground {
  readonly appearance = input<FuiSpinButtonAppearance>('outline');
  readonly size = input<FuiSpinButtonSize>('medium');
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  readonly placeholder = input('');
  readonly disabled = input(false);
  readonly invalid = input(false);
}
