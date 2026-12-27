export const TABLE_SIZES = ['extra-small', 'small', 'medium'] as const;
export type TableSizeOption = (typeof TABLE_SIZES)[number];

export const TABLE_SELECTION_MODES = ['none', 'single', 'multiselect'] as const;
export type TableSelectionModeOption = (typeof TABLE_SELECTION_MODES)[number];

export interface TableSampleItem {
  readonly id: string;
  readonly file: string;
  readonly author: string;
  readonly updated: string;
  readonly sizeKb: number;
}

export const TABLE_SAMPLE_ITEMS: readonly TableSampleItem[] = [
  { id: 'f1', file: 'Quarterly Report.docx', author: 'Aoi Sato', updated: '2h ago', sizeKb: 420 },
  { id: 'f2', file: 'Architecture.md', author: 'Kenji Tanaka', updated: 'Yesterday', sizeKb: 84 },
  { id: 'f3', file: 'Roadmap 2026.xlsx', author: 'Mina Suzuki', updated: '3d ago', sizeKb: 1280 },
];
