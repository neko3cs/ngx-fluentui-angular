import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiCheckbox } from '@neko3cs/ngx-fluentui-angular/checkbox';
import { CHECKBOX_SHAPES, CHECKBOX_SIZES, CHECKBOX_STATES } from './checkbox-options';

@Component({
  selector: 'sb-checkbox-matrix',
  imports: [FuiCheckbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checkbox-matrix.html',
})
export class CheckboxMatrix {
  protected readonly shapes = CHECKBOX_SHAPES;
  protected readonly sizes = CHECKBOX_SIZES;
  protected readonly states = CHECKBOX_STATES;
}
