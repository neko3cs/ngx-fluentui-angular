import { Calendar, DateRangeType } from '@fluentui/react-calendar-compat';
import {
  CALENDAR_MATRIX_CASES,
  CALENDAR_TODAY,
  type CalendarDateRangeTypeOption,
} from './calendar-options';

const RANGE_TYPE_MAP: Record<CalendarDateRangeTypeOption, DateRangeType> = {
  day: DateRangeType.Day,
  week: DateRangeType.Week,
  'work-week': DateRangeType.WorkWeek,
  month: DateRangeType.Month,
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
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
