import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FuiCalendar, type FuiDateRangeType } from '@neko3cs/ngx-fluentui-angular/calendar';
import { CALENDAR_TODAY } from './calendar-options';

@Component({
  selector: 'sb-calendar-playground',
  imports: [FuiCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './calendar-playground.html',
})
export class CalendarPlayground {
  protected readonly today = CALENDAR_TODAY;

  readonly dateRangeType = input<FuiDateRangeType>('day');
  readonly isMonthPickerVisible = input(true);
  readonly showMonthPickerAsOverlay = input(false);
  readonly showGoToToday = input(true);
  readonly showWeekNumbers = input(false);
  readonly showSixWeeksByDefault = input(false);
  readonly highlightCurrentMonth = input(false);
  readonly highlightSelectedMonth = input(false);
}
