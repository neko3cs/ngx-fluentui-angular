/** Localizable texts of `FuiCalendar`. `{0}` is replaced with the value that is described. */
export interface FuiCalendarStrings {
  readonly months: readonly string[];
  readonly shortMonths: readonly string[];
  /** Starting with Sunday. */
  readonly days: readonly string[];
  /** Starting with Sunday. */
  readonly shortDays: readonly string[];
  readonly goToToday: string;
  readonly prevMonthAriaLabel: string;
  readonly nextMonthAriaLabel: string;
  readonly prevYearAriaLabel: string;
  readonly nextYearAriaLabel: string;
  readonly prevYearRangeAriaLabel: string;
  readonly nextYearRangeAriaLabel: string;
  readonly monthPickerHeaderAriaLabel: string;
  readonly yearPickerHeaderAriaLabel: string;
  readonly weekNumberFormatString: string;
}

export const DEFAULT_FUI_CALENDAR_STRINGS: FuiCalendarStrings = {
  months: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  shortMonths: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  shortDays: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  goToToday: 'Go to today',
  prevMonthAriaLabel: 'Previous month',
  nextMonthAriaLabel: 'Next month',
  prevYearAriaLabel: 'Previous year',
  nextYearAriaLabel: 'Next year',
  prevYearRangeAriaLabel: 'Previous year range',
  nextYearRangeAriaLabel: 'Next year range',
  monthPickerHeaderAriaLabel: '{0}, change year',
  yearPickerHeaderAriaLabel: '{0}, change month',
  weekNumberFormatString: 'Week number {0}',
};

/** How `FuiCalendar` writes dates. */
export interface FuiDateFormatting {
  formatDay(date: Date): string;
  formatMonthDayYear(date: Date, strings: FuiCalendarStrings): string;
  formatMonthYear(date: Date, strings: FuiCalendarStrings): string;
  formatYear(date: Date): string;
}

export const DEFAULT_FUI_DATE_FORMATTING: FuiDateFormatting = {
  formatDay: (date) => String(date.getDate()),
  formatMonthDayYear: (date, strings) =>
    `${strings.months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`,
  formatMonthYear: (date, strings) => `${strings.months[date.getMonth()]} ${date.getFullYear()}`,
  formatYear: (date) => String(date.getFullYear()),
};

/** Date picked by the user in `FuiCalendar`. */
export interface FuiCalendarSelectDateEvent {
  readonly date: Date;
  /** Every selectable day of the selection, according to `dateRangeType`. */
  readonly selectedDateRange?: Date[];
}
