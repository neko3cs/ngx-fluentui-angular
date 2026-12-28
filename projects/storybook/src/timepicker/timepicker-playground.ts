import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { FuiInputAppearance, FuiInputSize } from '@neko3cs/ngx-fluentui-angular/input';
import {
  FuiTimePicker,
  type FuiTimePickerHourCycle,
} from '@neko3cs/ngx-fluentui-angular/timepicker';
import { TIMEPICKER_ANCHOR } from './timepicker-options';

@Component({
  selector: 'sb-timepicker-playground',
  imports: [FuiTimePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './timepicker-playground.html',
})
export class TimePickerPlayground {
  protected readonly dateAnchor = TIMEPICKER_ANCHOR;

  readonly placeholder = input('Select a time...');
  readonly appearance = input<FuiInputAppearance>('outline');
  readonly size = input<FuiInputSize>('medium');
  readonly startHour = input(0);
  readonly endHour = input(24);
  readonly increment = input(30);
  readonly hourCycle = input<FuiTimePickerHourCycle>('h23');
  readonly showSeconds = input(false);
  readonly freeform = input(false);
  readonly clearable = input(false);
  readonly disabled = input(false);
}
