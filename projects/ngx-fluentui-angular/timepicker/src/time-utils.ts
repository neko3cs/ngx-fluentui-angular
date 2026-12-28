/** `'h11'` is 0-11 AM/PM, `'h12'` 1-12 AM/PM, `'h23'` 00-23 and `'h24'` 01-24. */
export type FuiTimePickerHourCycle = 'h11' | 'h12' | 'h23' | 'h24';

/** Why the typed text could not be used as the time. */
export type FuiTimePickerErrorType = 'invalid-input' | 'out-of-bounds' | 'required';

/** Outcome of a selection or of validating typed text. */
export interface FuiTimeSelectionData {
  /** Value of the control after the selection. */
  readonly selectedTime: Date | null;
  readonly selectedTimeText: string;
  readonly errorType?: FuiTimePickerErrorType;
}

/** One entry of the list of `FuiTimePicker`. */
export interface FuiTimeOption {
  readonly date: Date;
  readonly text: string;
}

export type FuiFormatDateToTimeString = (
  date: Date,
  options: { readonly hourCycle: FuiTimePickerHourCycle; readonly showSeconds: boolean },
) => string;

/** Returns `null` for text that is not a time. The time is applied to the day of `anchor`. */
export type FuiParseTimeStringToDate = (text: string, anchor: Date) => Date | null;

const pad = (value: number) => String(value).padStart(2, '0');

/** Locale independent `HH:mm`, or `h:mm AM` with a 12 hour cycle. */
export const defaultFormatDateToTimeString: FuiFormatDateToTimeString = (
  date,
  { hourCycle, showSeconds },
) => {
  const hours = date.getHours();
  const minutes = `${pad(date.getMinutes())}${showSeconds ? `:${pad(date.getSeconds())}` : ''}`;
  switch (hourCycle) {
    case 'h23':
      return `${pad(hours)}:${minutes}`;
    case 'h24':
      return `${pad(hours || 24)}:${minutes}`;
    default: {
      const hour = hourCycle === 'h11' ? hours % 12 : hours % 12 || 12;
      return `${hour}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`;
    }
  }
};

/** Parses `HH:mm[:ss]` and `h:mm[:ss] AM|PM`. */
export const defaultParseTimeStringToDate: FuiParseTimeStringToDate = (text, anchor) => {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([ap])\.?m?\.?)?$/i.exec(text.trim());
  if (!match) {
    return null;
  }
  const [hour, minute, second] = [Number(match[1]), Number(match[2]), Number(match[3] ?? 0)];
  const period = match[4]?.toLowerCase();
  if (hour > (period ? 12 : 24) || minute > 59 || second > 59) {
    return null;
  }
  const date = new Date(anchor);
  date.setHours(period ? (hour % 12) + (period === 'p' ? 12 : 0) : hour % 24, minute, second, 0);
  return date;
};
