export const INFOLABEL_SIZES = ['small', 'medium', 'large'] as const;
export const INFOLABEL_WEIGHTS = ['regular', 'semibold'] as const;
export const INFOLABEL_STATES = [
  { name: 'default', required: false, disabled: false },
  { name: 'required', required: true, disabled: false },
  { name: 'disabled', required: false, disabled: true },
] as const;
