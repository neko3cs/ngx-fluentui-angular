import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiCheckbox,
  type FuiCheckboxLabelPosition,
  type FuiCheckboxShape,
  type FuiCheckboxSize,
} from '@neko3cs/ngx-fluentui-angular/checkbox';

@Component({
  selector: 'sb-checkbox-playground',
  imports: [FuiCheckbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checkbox-playground.html',
})
export class CheckboxPlayground {
  readonly label = input('Checkbox');
  readonly size = input<FuiCheckboxSize>('medium');
  readonly shape = input<FuiCheckboxShape>('square');
  readonly labelPosition = input<FuiCheckboxLabelPosition>('after');
  readonly indeterminate = input(false);
  readonly disabled = input(false);
}
