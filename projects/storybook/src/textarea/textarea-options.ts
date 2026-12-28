export const TEXTAREA_APPEARANCES = ['outline', 'filled-darker', 'filled-lighter'] as const;
export const TEXTAREA_SIZES = ['small', 'medium', 'large'] as const;
export const TEXTAREA_RESIZES = ['none', 'horizontal', 'vertical', 'both'] as const;
export const TEXTAREA_STATES = [
  { name: 'placeholder', value: '', disabled: false, readonly: false, invalid: false },
  { name: 'value', value: 'Text value', disabled: false, readonly: false, invalid: false },
  { name: 'disabled', value: 'Text value', disabled: true, readonly: false, invalid: false },
  { name: 'readonly', value: 'Text value', disabled: false, readonly: true, invalid: false },
  { name: 'invalid', value: 'Text value', disabled: false, readonly: false, invalid: true },
] as const;
