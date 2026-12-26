import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiSpinner,
  type FuiSpinnerAppearance,
  type FuiSpinnerLabelPosition,
  type FuiSpinnerSize,
} from '@neko3cs/ngx-fluentui-angular/spinner';

@Component({
  selector: 'sb-spinner-playground',
  imports: [FuiSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './spinner-playground.html',
})
export class SpinnerPlayground {
  readonly appearance = input<FuiSpinnerAppearance>('primary');
  readonly size = input<FuiSpinnerSize>('medium');
  readonly label = input('');
  readonly labelPosition = input<FuiSpinnerLabelPosition>('after');
  readonly delay = input(0);
}
