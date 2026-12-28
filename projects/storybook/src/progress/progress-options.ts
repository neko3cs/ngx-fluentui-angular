export const PROGRESS_COLORS = ['brand', 'success', 'warning', 'error'] as const;
export const PROGRESS_SHAPES = ['rounded', 'square'] as const;
export const PROGRESS_THICKNESSES = ['medium', 'large'] as const;
export const PROGRESS_STATES = [
  { name: 'determinate (50%)', value: 0.5 },
  { name: 'indeterminate', value: undefined },
] as const;
