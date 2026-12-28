export const CALENDAR_DATE_RANGE_TYPES = ['day', 'week', 'work-week', 'month'] as const;
export type CalendarDateRangeTypeOption = (typeof CALENDAR_DATE_RANGE_TYPES)[number];

export const CALENDAR_ANIMATION_DIRECTIONS = ['vertical', 'horizontal'] as const;
export type CalendarAnimationDirectionOption = (typeof CALENDAR_ANIMATION_DIRECTIONS)[number];

export const CALENDAR_TODAY = new Date(2026, 5, 15);

export const CALENDAR_MARKED_DAYS = (startingDate: Date, endingDate: Date): Date[] => {
  const days: Date[] = [];
  const cursor = new Date(
    startingDate.getFullYear(),
    startingDate.getMonth(),
    startingDate.getDate(),
  );
  while (cursor <= endingDate) {
    if (cursor.getDate() === 10 || cursor.getDate() === 15 || cursor.getDate() === 22) {
      days.push(new Date(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
};

export const CALENDAR_MATRIX_CASES = [
  {
    name: 'default',
    dateRangeType: 'day' as const,
    showMonthPickerAsOverlay: false,
    showWeekNumbers: false,
    showGoToToday: true,
    markedDays: false,
    value: new Date(2026, 5, 15),
  },
  {
    name: 'overlay month picker',
    dateRangeType: 'day' as const,
    showMonthPickerAsOverlay: true,
    showWeekNumbers: false,
    showGoToToday: true,
    markedDays: false,
    value: new Date(2026, 5, 15),
  },
  {
    name: 'week numbers + week range',
    dateRangeType: 'week' as const,
    showMonthPickerAsOverlay: false,
    showWeekNumbers: true,
    showGoToToday: true,
    markedDays: false,
    value: new Date(2026, 5, 15),
  },
  {
    name: 'marked days',
    dateRangeType: 'day' as const,
    showMonthPickerAsOverlay: false,
    showWeekNumbers: false,
    showGoToToday: true,
    markedDays: true,
    value: new Date(2026, 5, 15),
  },
] as const;
