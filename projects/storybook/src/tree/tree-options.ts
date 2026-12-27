export const TREE_SIZES = ['small', 'medium'] as const;
export type TreeSizeOption = (typeof TREE_SIZES)[number];

export const TREE_APPEARANCES = ['subtle', 'subtle-alpha', 'transparent'] as const;
export type TreeAppearanceOption = (typeof TREE_APPEARANCES)[number];

export const TREE_SELECTION_MODES = ['none', 'single', 'multiselect'] as const;
export type TreeSelectionModeOption = (typeof TREE_SELECTION_MODES)[number];
