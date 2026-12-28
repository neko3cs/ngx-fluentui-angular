import {
  DEFAULT_FUI_CALENDAR_STRINGS,
  type FuiCalendarStrings,
} from '@neko3cs/ngx-fluentui-angular/calendar';

/** Localizable texts of `FuiDatePicker` and its calendar. */
export interface FuiDatePickerStrings extends FuiCalendarStrings {
  readonly openCalendarAriaLabel: string;
  readonly clearAriaLabel: string;
  readonly popupAriaLabel: string;
}

export const DEFAULT_FUI_DATEPICKER_STRINGS: FuiDatePickerStrings = {
  ...DEFAULT_FUI_CALENDAR_STRINGS,
  openCalendarAriaLabel: 'Open calendar',
  clearAriaLabel: 'Clear date',
  popupAriaLabel: 'Calendar',
};

/** Why the typed text could not be used as the date. */
export type FuiDatePickerValidationError = 'invalid-input' | 'out-of-bounds' | 'required';

export interface FuiDatePickerValidationResult {
  /** `undefined` when the text was accepted. */
  readonly error?: FuiDatePickerValidationError;
  /** Value of the control after the validation. */
  readonly value: Date | null;
}

export function defaultFormatDate(date?: Date): string {
  return date ? date.toDateString() : '';
}

/** Parses `yyyy-MM-dd` as a local date, and anything else as `Date.parse()` does. */
export function defaultParseDateFromString(dateStr: string): Date | null {
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(dateStr.trim());
  if (iso) {
    const [year, month, day] = [Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])];
    const date = new Date(year, month, day);
    return date.getMonth() === month && date.getDate() === day ? date : null;
  }
  const time = Date.parse(dateStr);
  return Number.isNaN(time) ? null : new Date(time);
}
