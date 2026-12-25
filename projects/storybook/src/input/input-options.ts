export const INPUT_APPEARANCES = [
  'outline',
  'underline',
  'filled-darker',
  'filled-lighter',
] as const;
export const INPUT_SIZES = ['small', 'medium', 'large'] as const;
export const INPUT_TYPES = ['text', 'email', 'number', 'password', 'search', 'tel', 'url'] as const;
export const INPUT_STATES = [
  { name: 'placeholder', value: '', disabled: false, readonly: false, invalid: false },
  { name: 'value', value: 'Value', disabled: false, readonly: false, invalid: false },
  { name: 'disabled', value: 'Value', disabled: true, readonly: false, invalid: false },
  { name: 'readonly', value: 'Value', disabled: false, readonly: true, invalid: false },
  { name: 'invalid', value: 'Value', disabled: false, readonly: false, invalid: true },
] as const;

export type InputType = (typeof INPUT_TYPES)[number];
