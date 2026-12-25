export const DROPDOWN_APPEARANCES = [
  'outline',
  'underline',
  'filled-darker',
  'filled-lighter',
] as const;
export const DROPDOWN_SIZES = ['small', 'medium', 'large'] as const;
export const DROPDOWN_STATES = [
  { name: 'placeholder', value: '', disabled: false, invalid: false },
  { name: 'value', value: 'cat', disabled: false, invalid: false },
  { name: 'disabled', value: 'cat', disabled: true, invalid: false },
  { name: 'invalid', value: 'cat', disabled: false, invalid: true },
] as const;
export const DROPDOWN_OPTIONS = [
  { value: 'cat', text: 'Cat', disabled: false },
  { value: 'caterpillar', text: 'Caterpillar', disabled: false },
  { value: 'dog', text: 'Dog', disabled: false },
  { value: 'ferret', text: 'Ferret (disabled)', disabled: true },
  { value: 'fish', text: 'Fish', disabled: false },
  { value: 'hamster', text: 'Hamster', disabled: false },
  { value: 'snake', text: 'Snake', disabled: false },
] as const;
