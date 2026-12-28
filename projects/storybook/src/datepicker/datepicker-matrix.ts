import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiDatePicker } from '@neko3cs/ngx-fluentui-angular/datepicker';
import {
  DATEPICKER_APPEARANCES,
  DATEPICKER_SIZES,
  DATEPICKER_STATES,
  DATEPICKER_TODAY,
} from './datepicker-options';

@Component({
  selector: 'sb-datepicker-matrix',
  imports: [FuiDatePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './datepicker-matrix.html',
})
export class DatePickerMatrix {
  protected readonly today = DATEPICKER_TODAY;
  protected readonly appearances = DATEPICKER_APPEARANCES;
  protected readonly sizes = DATEPICKER_SIZES;
  protected readonly states = DATEPICKER_STATES;
}
