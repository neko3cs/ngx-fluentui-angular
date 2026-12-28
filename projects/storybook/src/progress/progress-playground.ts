import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiProgressBar,
  type FuiProgressBarColor,
  type FuiProgressBarShape,
  type FuiProgressBarThickness,
} from '@neko3cs/ngx-fluentui-angular/progress';

@Component({
  selector: 'sb-progress-playground',
  imports: [FuiProgressBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './progress-playground.html',
})
export class ProgressPlayground {
  readonly indeterminate = input(false);
  readonly value = input(0.5);
  readonly thickness = input<FuiProgressBarThickness>('medium');
  readonly shape = input<FuiProgressBarShape>('rounded');
  readonly color = input<FuiProgressBarColor>('brand');
}
