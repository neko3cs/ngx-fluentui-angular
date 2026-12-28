import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiCalendar } from '@neko3cs/ngx-fluentui-angular/calendar';
import { CALENDAR_MARKED_DAYS, CALENDAR_MATRIX_CASES, CALENDAR_TODAY } from './calendar-options';

@Component({
  selector: 'sb-calendar-matrix',
  imports: [FuiCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './calendar-matrix.html',
})
export class CalendarMatrix {
  protected readonly today = CALENDAR_TODAY;
  protected readonly markedDays = CALENDAR_MARKED_DAYS;
  protected readonly cases = CALENDAR_MATRIX_CASES;
}
