export const CHECKBOX_SIZES = ['medium', 'large'] as const;
export const CHECKBOX_SHAPES = ['square', 'circular'] as const;
export const CHECKBOX_LABEL_POSITIONS = ['after', 'before'] as const;
export const CHECKBOX_STATES = [
  { name: 'unchecked', checked: false, indeterminate: false, disabled: false },
  { name: 'checked', checked: true, indeterminate: false, disabled: false },
  { name: 'mixed', checked: false, indeterminate: true, disabled: false },
  { name: 'disabled', checked: false, indeterminate: false, disabled: true },
  { name: 'disabled checked', checked: true, indeterminate: false, disabled: true },
  { name: 'disabled mixed', checked: false, indeterminate: true, disabled: true },
] as const;
