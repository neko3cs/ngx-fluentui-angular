export const BREADCRUMB_SIZES = ['small', 'medium', 'large'] as const;
export const BREADCRUMB_FOCUS_MODES = ['tab', 'arrow'] as const;
export const BREADCRUMB_ITEMS = [
  { id: 'item-1', label: 'Item 1', current: false, disabled: false },
  { id: 'item-2', label: 'Item 2', current: false, disabled: false },
  { id: 'item-3', label: 'Item 3', current: false, disabled: true },
  { id: 'item-4', label: 'Item 4', current: true, disabled: false },
] as const;
