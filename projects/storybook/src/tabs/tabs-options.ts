export const TABS_APPEARANCES = [
  'transparent',
  'subtle',
  'subtle-circular',
  'filled-circular',
] as const;
export const TABS_SIZES = ['small', 'medium', 'large'] as const;
export const TABS = [
  { value: 'first', disabled: false },
  { value: 'second', disabled: false },
  { value: 'third', disabled: true },
] as const;
