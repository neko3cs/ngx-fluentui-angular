import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiCalendar,
  type FuiCalendarAnimationDirection,
  type FuiDateRangeType,
} from '@neko3cs/ngx-fluentui-angular/calendar';
import { CALENDAR_MARKED_DAYS, CALENDAR_TODAY } from './calendar-options';

@Component({
  selector: 'sb-calendar-playground',
  imports: [FuiCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './calendar-playground.html',
})
export class CalendarPlayground {
  protected readonly today = CALENDAR_TODAY;
  protected readonly markedDays = CALENDAR_MARKED_DAYS;

  readonly dateRangeType = input<FuiDateRangeType>('day');
  readonly isMonthPickerVisible = input(true);
  readonly showMonthPickerAsOverlay = input(false);
  readonly showGoToToday = input(true);
  readonly showWeekNumbers = input(false);
  readonly showSixWeeksByDefault = input(false);
  readonly highlightCurrentMonth = input(false);
  readonly highlightSelectedMonth = input(false);
  readonly showMarkedDays = input(false);
  readonly animationDirection = input<FuiCalendarAnimationDirection>('vertical');
}
