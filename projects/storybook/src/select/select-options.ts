export const SELECT_APPEARANCES = [
  'outline',
  'underline',
  'filled-darker',
  'filled-lighter',
] as const;
export const SELECT_SIZES = ['small', 'medium', 'large'] as const;
export const SELECT_OPTIONS = ['Red', 'Green', 'Blue'] as const;
export const SELECT_STATES = [
  { name: 'default', disabled: false, invalid: false },
  { name: 'disabled', disabled: true, invalid: false },
  { name: 'invalid', disabled: false, invalid: true },
] as const;
