export const TIMEPICKER_APPEARANCES = [
  'outline',
  'underline',
  'filled-darker',
  'filled-lighter',
] as const;

export const TIMEPICKER_SIZES = ['small', 'medium', 'large'] as const;

export const TIMEPICKER_HOUR_CYCLES = ['h11', 'h12', 'h23', 'h24'] as const;

export const TIMEPICKER_INCREMENTS = [15, 30, 60] as const;

export const TIMEPICKER_ANCHOR = new Date(2026, 5, 15, 0, 0, 0, 0);

export const TIMEPICKER_STATES = [
  { name: 'placeholder', value: null, disabled: false },
  { name: 'value', value: new Date(2026, 5, 15, 9, 30, 0, 0), disabled: false },
  { name: 'disabled', value: new Date(2026, 5, 15, 9, 30, 0, 0), disabled: true },
] as const;
