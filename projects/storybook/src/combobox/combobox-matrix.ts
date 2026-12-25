import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiCombobox } from '@neko3cs/ngx-fluentui-angular/combobox';
import { FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';
import {
  DROPDOWN_APPEARANCES,
  DROPDOWN_OPTIONS,
  DROPDOWN_SIZES,
  DROPDOWN_STATES,
} from '../dropdown/dropdown-options';

@Component({
  selector: 'sb-combobox-matrix',
  imports: [FuiCombobox, FuiOption],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './combobox-matrix.html',
})
export class ComboboxMatrix {
  protected readonly appearances = DROPDOWN_APPEARANCES;
  protected readonly sizes = DROPDOWN_SIZES;
  protected readonly states = DROPDOWN_STATES;
  protected readonly options = DROPDOWN_OPTIONS;
}
