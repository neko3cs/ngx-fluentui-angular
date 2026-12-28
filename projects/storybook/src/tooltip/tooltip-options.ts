export const TOOLTIP_APPEARANCES = ['normal', 'inverted'] as const;
export const TOOLTIP_POSITIONINGS = [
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
export const TOOLTIP_MATRIX_POSITIONS = ['above', 'below', 'before', 'after'] as const;
export const TOOLTIP_RELATIONSHIPS = ['label', 'description', 'inaccessible'] as const;

export type TooltipPositioning = (typeof TOOLTIP_POSITIONINGS)[number];
