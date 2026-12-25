export const POPOVER_POSITIONS = [
  'above',
  'above-start',
  'above-end',
  'below',
  'below-start',
  'below-end',
  'before',
  'before-top',
  'before-bottom',
  'after',
  'after-top',
  'after-bottom',
] as const;
export const POPOVER_APPEARANCES = ['normal', 'inverted', 'brand'] as const;
export const POPOVER_SIZES = ['small', 'medium', 'large'] as const;

export type PopoverPosition = (typeof POPOVER_POSITIONS)[number];
