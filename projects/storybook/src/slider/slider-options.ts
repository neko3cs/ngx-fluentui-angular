export const SLIDER_SIZES = ['small', 'medium'] as const;
export const SLIDER_STATES = [
  { name: 'default', value: 50, step: undefined, vertical: false, disabled: false },
  { name: 'stepped', value: 40, step: 20, vertical: false, disabled: false },
  { name: 'disabled', value: 50, step: undefined, vertical: false, disabled: true },
  { name: 'vertical', value: 50, step: undefined, vertical: true, disabled: false },
  { name: 'vertical disabled', value: 50, step: undefined, vertical: true, disabled: true },
] as const;
