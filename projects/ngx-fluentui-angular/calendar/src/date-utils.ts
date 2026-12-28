/** Unit of the selection, matching `@fluentui/react-calendar-compat`. */
export type FuiDateRangeType = 'day' | 'week' | 'month' | 'work-week';

/** Day of the week as returned by `Date.getDay()` (`0` is Sunday). */
export type FuiDayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const DAYS_IN_WEEK = 7;

/** Local midnight of the given day. Unlike `new Date(y, m, d)`, years below 100 are kept. */
export function createDate(year: number, month: number, day: number): Date {
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month, day);
  return date;
}

/** Negative, zero or positive as the day of `a` is before, equal to or after the day of `b`. */
export function compareDatePart(a: Date, b: Date): number {
  return (
    a.getFullYear() - b.getFullYear() || a.getMonth() - b.getMonth() || a.getDate() - b.getDate()
  );
}

/** Whether both are the same day, ignoring the time, or both are missing. */
export function compareDates(a: Date | null | undefined, b: Date | null | undefined): boolean {
  return a && b ? compareDatePart(a, b) === 0 : !a && !b;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** Adds months, staying in the target month when it is shorter than the day of `date`. */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const last = createDate(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(date.getDate(), last));
  return result;
}

export function addYears(date: Date, years: number): Date {
  return addMonths(date, years * 12);
}

/** First day of the week that contains `date`. */
export function getStartOfWeek(date: Date, firstDayOfWeek: FuiDayOfWeek): Date {
  return addDays(date, -((date.getDay() - firstDayOfWeek + DAYS_IN_WEEK) % DAYS_IN_WEEK));
}

/** Week of the year of `date`, where week 1 contains January 1st. */
export function getWeekNumber(date: Date, firstDayOfWeek: FuiDayOfWeek): number {
  const januaryFirst = createDate(date.getFullYear(), 0, 1);
  const offset = (januaryFirst.getDay() - firstDayOfWeek + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  const dayOfYear = Math.round(
    (createDate(date.getFullYear(), date.getMonth(), date.getDate()).getTime() -
      januaryFirst.getTime()) /
      86_400_000,
  );
  return Math.floor((dayOfYear + offset) / DAYS_IN_WEEK) + 1;
}

/** Days that are selected together with `date`. */
export function getDateRangeArray(
  date: Date,
  dateRangeType: FuiDateRangeType,
  firstDayOfWeek: FuiDayOfWeek,
  workWeekDays: readonly FuiDayOfWeek[] = [1, 2, 3, 4, 5],
): Date[] {
  if (dateRangeType === 'day') {
    return [createDate(date.getFullYear(), date.getMonth(), date.getDate())];
  }
  if (dateRangeType === 'month') {
    const days = createDate(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    return Array.from({ length: days }, (_, i) =>
      createDate(date.getFullYear(), date.getMonth(), i + 1),
    );
  }
  const start = getStartOfWeek(
    createDate(date.getFullYear(), date.getMonth(), date.getDate()),
    firstDayOfWeek,
  );
  const week = Array.from({ length: DAYS_IN_WEEK }, (_, i) => addDays(start, i));
  return dateRangeType === 'week'
    ? week
    : week.filter((day) => workWeekDays.includes(day.getDay() as FuiDayOfWeek));
}

/** Whether the day of `date` is within `minDate` and `maxDate`, both inclusive. */
export function isDateInBounds(date: Date, minDate?: Date | null, maxDate?: Date | null): boolean {
  return (
    (!minDate || compareDatePart(date, minDate) >= 0) &&
    (!maxDate || compareDatePart(date, maxDate) <= 0)
  );
}

export function isDateRestricted(date: Date, restrictedDates: readonly Date[]): boolean {
  return restrictedDates.some((restricted) => compareDatePart(date, restricted) === 0);
}

/** `date`, or the bound that it is beyond. @internal */
export function clampDate(date: Date, minDate: Date | null, maxDate: Date | null): Date {
  if (minDate && compareDatePart(date, minDate) < 0) {
    return minDate;
  }
  return maxDate && compareDatePart(date, maxDate) > 0 ? maxDate : date;
}
