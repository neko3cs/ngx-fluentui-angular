export const SPINBUTTON_APPEARANCES = [
  'outline',
  'underline',
  'filled-darker',
  'filled-lighter',
] as const;
export const SPINBUTTON_SIZES = ['small', 'medium'] as const;
export const SPINBUTTON_STATES = [
  { name: 'default', value: 10, disabled: false, invalid: false },
  { name: 'disabled', value: 10, disabled: true, invalid: false },
  { name: 'invalid', value: 10, disabled: false, invalid: true },
] as const;
