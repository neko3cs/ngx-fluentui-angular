export const LABEL_SIZES = ['small', 'medium', 'large'] as const;
export const LABEL_WEIGHTS = ['regular', 'semibold'] as const;
export const LABEL_STATES = [
  { name: 'default', required: false, disabled: false },
  { name: 'required', required: true, disabled: false },
  { name: 'disabled', required: false, disabled: true },
  { name: 'required + disabled', required: true, disabled: true },
] as const;
