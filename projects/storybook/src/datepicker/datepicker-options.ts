export const DATEPICKER_APPEARANCES = [
  'outline',
  'underline',
  'filled-darker',
  'filled-lighter',
] as const;

export const DATEPICKER_SIZES = ['small', 'medium', 'large'] as const;

export const DATEPICKER_TODAY = new Date(2026, 5, 15);

export const DATEPICKER_STATES = [
  { name: 'placeholder', value: null, disabled: false },
  { name: 'value', value: new Date(2026, 5, 15), disabled: false },
  { name: 'disabled', value: new Date(2026, 5, 15), disabled: true },
] as const;
