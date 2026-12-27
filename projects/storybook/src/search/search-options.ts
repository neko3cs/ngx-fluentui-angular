export const SEARCH_APPEARANCES = [
  'outline',
  'underline',
  'filled-darker',
  'filled-lighter',
] as const;
export const SEARCH_SIZES = ['small', 'medium', 'large'] as const;
export const SEARCH_STATES = [
  { name: 'placeholder', value: '', disabled: false, readonly: false, invalid: false },
  { name: 'value', value: 'Query', disabled: false, readonly: false, invalid: false },
  { name: 'disabled', value: 'Query', disabled: true, readonly: false, invalid: false },
  { name: 'readonly', value: 'Query', disabled: false, readonly: true, invalid: false },
  { name: 'invalid', value: 'Query', disabled: false, readonly: false, invalid: true },
] as const;
