import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiLabel,
  type FuiLabelSize,
  type FuiLabelWeight,
} from '@neko3cs/ngx-fluentui-angular/label';

@Component({
  selector: 'sb-label-playground',
  imports: [FuiLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './label-playground.html',
})
export class LabelPlayground {
  readonly text = input('Label text');
  readonly size = input<FuiLabelSize>('medium');
  readonly weight = input<FuiLabelWeight>('regular');
  readonly required = input(false);
  readonly disabled = input(false);
}
