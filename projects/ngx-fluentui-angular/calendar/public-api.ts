/*
 * Public API Surface of @neko3cs/ngx-fluentui-angular/calendar
 */

export {
  FuiCalendar,
  type FuiCalendarAnimationDirection,
  type FuiCalendarGetMarkedDays,
} from './src/calendar';
export {
  DEFAULT_FUI_CALENDAR_STRINGS,
  DEFAULT_FUI_DATE_FORMATTING,
  type FuiCalendarSelectDateEvent,
  type FuiCalendarStrings,
  type FuiDateFormatting,
} from './src/calendar-strings';
export {
  addDays,
  addMonths,
  addYears,
  compareDatePart,
  compareDates,
  type FuiDateRangeType,
  type FuiDayOfWeek,
  getDateRangeArray,
  isDateInBounds,
  isDateRestricted,
} from './src/date-utils';
