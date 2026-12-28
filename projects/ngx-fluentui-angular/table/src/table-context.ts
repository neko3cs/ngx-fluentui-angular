import { InjectionToken, type Signal } from '@angular/core';

export type FuiTableSize = 'extra-small' | 'small' | 'medium';
export type FuiTableRowAppearance = 'none' | 'brand' | 'neutral';
export type FuiTableSelectionAppearance = 'brand' | 'neutral';
export type FuiTableSortDirection = 'ascending' | 'descending';
export type FuiTableSelectionMode = 'single' | 'multiselect';
export type FuiDataGridFocusMode = 'cell' | 'row_unstable' | 'composite' | 'none';

export interface FuiTableColumnResizeEvent {
  readonly columnId: string;
  readonly width: number;
}

export interface FuiTableSortState {
  readonly sortColumn: string | undefined;
  readonly sortDirection: FuiTableSortDirection;
}

export interface FuiTableColumnDefinition<TItem = unknown> {
  readonly columnId: string;
  readonly compare?: (a: TItem, b: TItem) => number;
  readonly minWidth?: number;
  readonly maxWidth?: number;
  readonly defaultWidth?: number;
  readonly idealWidth?: number;
}

export interface FuiTableContext {
  readonly size: Signal<FuiTableSize>;
  readonly sortable: Signal<boolean>;
  readonly noNativeElements: Signal<boolean>;
}

export interface FuiDataGridContext {
  readonly size: Signal<FuiTableSize>;
  readonly sortable: Signal<boolean>;
  readonly sortState: Signal<FuiTableSortState>;
  readonly selectionMode: Signal<FuiTableSelectionMode | undefined>;
  readonly selectionAppearance: Signal<FuiTableSelectionAppearance>;
  readonly selectedItems: Signal<readonly string[]>;
  readonly subtleSelection: Signal<boolean>;
  readonly resizableColumns: Signal<boolean>;
  readonly columnWidths: Signal<Readonly<Record<string, number>>>;
  readonly focusMode: Signal<FuiDataGridFocusMode>;
  readonly allRowsSelected: Signal<boolean>;
  readonly someRowsSelected: Signal<boolean>;
  toggleColumnSort(columnId: string, event?: Event): void;
  isRowSelected(rowId: string): boolean;
  toggleRow(rowId: string, event?: Event): void;
  toggleAllRows(event?: Event): void;
  setColumnWidth(columnId: string, width: number): void;
  getColumnMinWidth(columnId: string): number;
}

export interface FuiDataGridRowContext {
  readonly rowId: Signal<string | undefined>;
  readonly selected: Signal<boolean>;
}

/** @internal */
export const FUI_TABLE_CONTEXT = new InjectionToken<FuiTableContext>('FUI_TABLE_CONTEXT');

/** @internal */
export const FUI_DATA_GRID_CONTEXT = new InjectionToken<FuiDataGridContext>(
  'FUI_DATA_GRID_CONTEXT',
);

/** @internal */
export const FUI_DATA_GRID_ROW_CONTEXT = new InjectionToken<FuiDataGridRowContext>(
  'FUI_DATA_GRID_ROW_CONTEXT',
);
