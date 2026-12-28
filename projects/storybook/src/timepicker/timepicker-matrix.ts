import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiTimePicker } from '@neko3cs/ngx-fluentui-angular/timepicker';
import {
  TIMEPICKER_ANCHOR,
  TIMEPICKER_APPEARANCES,
  TIMEPICKER_SIZES,
  TIMEPICKER_STATES,
} from './timepicker-options';

@Component({
  selector: 'sb-timepicker-matrix',
  imports: [FuiTimePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './timepicker-matrix.html',
})
export class TimePickerMatrix {
  protected readonly dateAnchor = TIMEPICKER_ANCHOR;
  protected readonly appearances = TIMEPICKER_APPEARANCES;
  protected readonly sizes = TIMEPICKER_SIZES;
  protected readonly states = TIMEPICKER_STATES;
}
