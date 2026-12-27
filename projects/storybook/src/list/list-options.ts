export const LIST_SELECTION_MODES = ['none', 'single', 'multiselect'] as const;
export type ListSelectionModeOption = (typeof LIST_SELECTION_MODES)[number];

export const LIST_NAVIGATION_MODES = ['none', 'items', 'composite'] as const;
export type ListNavigationModeOption = (typeof LIST_NAVIGATION_MODES)[number];

export const LIST_SAMPLE_ITEMS = [
  { value: 'design', label: 'Design tokens review', disabled: false },
  { value: 'a11y', label: 'Accessibility audit', disabled: false },
  { value: 'release', label: 'Release notes (locked)', disabled: true },
] as const;
