import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FuiDatePicker } from '@neko3cs/ngx-fluentui-angular/datepicker';
import type { FuiInputAppearance, FuiInputSize } from '@neko3cs/ngx-fluentui-angular/input';
import { DATEPICKER_TODAY } from './datepicker-options';

@Component({
  selector: 'sb-datepicker-playground',
  imports: [FuiDatePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './datepicker-playground.html',
})
export class DatePickerPlayground {
  protected readonly today = DATEPICKER_TODAY;

  readonly placeholder = input('Select a date...');
  readonly appearance = input<FuiInputAppearance>('outline');
  readonly size = input<FuiInputSize>('medium');
  readonly allowTextInput = input(false);
  readonly showGoToToday = input(true);
  readonly showWeekNumbers = input(false);
  readonly showMonthPickerAsOverlay = input(false);
  readonly disabled = input(false);
}
