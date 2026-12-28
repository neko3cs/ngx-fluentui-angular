export const SWITCH_LABEL_POSITIONS = ['after', 'before', 'above'] as const;
export const SWITCH_STATES = [
  { name: 'unchecked', checked: false, disabled: false },
  { name: 'checked', checked: true, disabled: false },
  { name: 'disabled', checked: false, disabled: true },
  { name: 'disabled checked', checked: true, disabled: true },
] as const;
