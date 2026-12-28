import { AnimationDirection, Calendar, DateRangeType } from '@fluentui/react-calendar-compat';
import {
  CALENDAR_MARKED_DAYS,
  CALENDAR_MATRIX_CASES,
  CALENDAR_TODAY,
  type CalendarAnimationDirectionOption,
  type CalendarDateRangeTypeOption,
} from './calendar-options';

const RANGE_TYPE_MAP: Record<CalendarDateRangeTypeOption, DateRangeType> = {
  day: DateRangeType.Day,
  week: DateRangeType.Week,
  'work-week': DateRangeType.WorkWeek,
  month: DateRangeType.Month,
};

const ANIMATION_DIRECTION_MAP: Record<CalendarAnimationDirectionOption, AnimationDirection> = {
  vertical: AnimationDirection.Vertical,
  horizontal: AnimationDirection.Horizontal,
};

export interface ReactCalendarPlaygroundProps {
  dateRangeType: CalendarDateRangeTypeOption;
  isMonthPickerVisible: boolean;
  showMonthPickerAsOverlay: boolean;
  showGoToToday: boolean;
  showWeekNumbers: boolean;
  showSixWeeksByDefault: boolean;
  highlightCurrentMonth: boolean;
  highlightSelectedMonth: boolean;
  showMarkedDays: boolean;
  animationDirection: CalendarAnimationDirectionOption;
}

export function ReactCalendarPlayground({
  dateRangeType,
  isMonthPickerVisible,
  showMonthPickerAsOverlay,
  showGoToToday,
  showWeekNumbers,
  showSixWeeksByDefault,
  highlightCurrentMonth,
  highlightSelectedMonth,
  showMarkedDays,
  animationDirection,
}: ReactCalendarPlaygroundProps) {
  return (
    <Calendar
      today={CALENDAR_TODAY}
      dateRangeType={RANGE_TYPE_MAP[dateRangeType]}
      isMonthPickerVisible={isMonthPickerVisible}
      showMonthPickerAsOverlay={showMonthPickerAsOverlay}
      showGoToToday={showGoToToday}
      showWeekNumbers={showWeekNumbers}
      showSixWeeksByDefault={showSixWeeksByDefault}
      highlightCurrentMonth={highlightCurrentMonth}
      highlightSelectedMonth={highlightSelectedMonth}
      calendarDayProps={{
        animationDirection: ANIMATION_DIRECTION_MAP[animationDirection],
        ...(showMarkedDays ? { getMarkedDays: CALENDAR_MARKED_DAYS } : {}),
      }}
      calendarMonthProps={{
        animationDirection: ANIMATION_DIRECTION_MAP[animationDirection],
      }}
    />
  );
}

export function ReactCalendarMatrix() {
  return (
    <table className="sb-matrix">
      <tbody>
        {CALENDAR_MATRIX_CASES.map((item) => (
          <tr key={item.name}>
            <th scope="row">{item.name}</th>
            <td>
              <Calendar
                today={CALENDAR_TODAY}
                value={item.value}
                dateRangeType={RANGE_TYPE_MAP[item.dateRangeType]}
                showMonthPickerAsOverlay={item.showMonthPickerAsOverlay}
                showWeekNumbers={item.showWeekNumbers}
                showGoToToday={item.showGoToToday}
                calendarDayProps={
                  item.markedDays ? { getMarkedDays: CALENDAR_MARKED_DAYS } : undefined
                }
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
