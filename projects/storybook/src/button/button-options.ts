export const BUTTON_APPEARANCES = [
  'secondary',
  'primary',
  'outline',
  'subtle',
  'transparent',
] as const;
export const BUTTON_SIZES = ['small', 'medium', 'large'] as const;
export const BUTTON_SHAPES = ['rounded', 'circular', 'square'] as const;
export const BUTTON_CONTENTS = ['text', 'icon and text', 'icon only'] as const;
export const BUTTON_STATES = [
  { name: 'default', disabled: false, disabledFocusable: false },
  { name: 'disabled', disabled: true, disabledFocusable: false },
  { name: 'disabledFocusable', disabled: false, disabledFocusable: true },
] as const;

export type ButtonContent = (typeof BUTTON_CONTENTS)[number];
