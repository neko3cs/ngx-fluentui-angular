import { isElementRtl } from '@neko3cs/ngx-fluentui-angular/core';
import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import {
  FUI_DATA_GRID_CONTEXT,
  type FuiDataGridContext,
  type FuiDataGridFocusMode,
  type FuiTableColumnDefinition,
  type FuiTableColumnResizeEvent,
  type FuiTableSelectionAppearance,
  type FuiTableSelectionMode,
  type FuiTableSize,
  type FuiTableSortState,
} from './table-context';

const GRID_CELL_SELECTOR = '[role="columnheader"], [role="gridcell"]';

/**
 * Fluent 2 DataGrid following `@fluentui/react-table` v9.
 *
 * Provides `items` / `columns` / `getRowId`, controlled or uncontrolled sorting (`sortState`),
 * single or multi-row selection (`selectedItems`), resizable columns, and 2D keyboard grid navigation.
 */
@Component({
  selector: 'fui-data-grid',
  exportAs: 'fuiDataGrid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './table.css',
  templateUrl: './table-content.html',
  providers: [
    {
      provide: FUI_DATA_GRID_CONTEXT,
      useFactory: (): FuiDataGridContext => {
        const grid = inject(FuiDataGrid);
        return {
          size: grid.size,
          sortable: grid.sortable,
          sortState: grid.sortState,
          selectionMode: grid.selectionMode,
          selectionAppearance: grid.selectionAppearance,
          selectedItems: grid.selectedItems,
          subtleSelection: grid.subtleSelection,
          resizableColumns: grid.resizableColumns,
          columnWidths: grid.columnWidths,
          focusMode: grid.focusMode,
          allRowsSelected: grid.allRowsSelected,
          someRowsSelected: grid.someRowsSelected,
          toggleColumnSort: (columnId, event) => grid.toggleColumnSort(columnId, event),
          isRowSelected: (rowId) => grid.isRowSelected(rowId),
          toggleRow: (rowId, event) => grid.toggleRow(rowId, event),
          toggleAllRows: (event) => grid.toggleAllRows(event),
          setColumnWidth: (columnId, width) => grid.setColumnWidth(columnId, width),
          getColumnMinWidth: (columnId) => grid.getColumnMinWidth(columnId),
        };
      },
    },
  ],
  host: {
    class: 'fui-data-grid',
    role: 'grid',
    '[class.fui-data-grid--small]': "size() === 'small'",
    '[class.fui-data-grid--extra-small]': "size() === 'extra-small'",
    '[attr.aria-multiselectable]': "selectionMode() === 'multiselect' ? 'true' : null",
    '(keydown)': 'onKeyDown($event)',
  },
})
export class FuiDataGrid<TItem = unknown> {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly directionality = inject(Directionality, { optional: true });

  /** Data rows to display and sort. */
  readonly items = input<readonly TItem[]>([]);

  /** Column definitions providing `compare` functions and optional resize bounds. */
  readonly columns = input<readonly FuiTableColumnDefinition<TItem>[]>([]);

  /** Derives a stable string row ID for selection tracking. Defaults to row index. */
  readonly getRowId = input<(item: TItem, index: number) => string>((_, index) => String(index));

  /** Row density (`'medium' | 'small' | 'extra-small'`). Defaults to `'medium'`. */
  readonly size = input<FuiTableSize>('medium');

  /** Enables interactive column sorting. */
  readonly sortable = input(false, { transform: booleanAttribute });

  /** Active sort column and direction. Supports two-way binding via `[(sortState)]`. */
  readonly sortState = model<FuiTableSortState>({
    sortColumn: undefined,
    sortDirection: 'ascending',
  });

  /** Emits whenever the user changes sort state via a header cell. */
  readonly sortChange = output<FuiTableSortState>();

  /** Row selection mode (`'single' | 'multiselect'`). Omit to disable selection. */
  readonly selectionMode = input<FuiTableSelectionMode | undefined>(undefined);

  /** Visual highlight appearance for selected rows (`'brand' | 'neutral'`). Defaults to `'brand'`. */
  readonly selectionAppearance = input<FuiTableSelectionAppearance>('brand');

  /** Selected row IDs. Supports two-way binding via `[(selectedItems)]`. */
  readonly selectedItems = model<readonly string[]>([]);

  /** Emits whenever row selection changes. */
  readonly selectionChange = output<readonly string[]>();

  /** Hides unchecked selection indicators until row hover/focus. */
  readonly subtleSelection = input(false, { transform: booleanAttribute });

  /** Enables interactive column resize handles on `FuiDataGridHeaderCell`. */
  readonly resizableColumns = input(false, { transform: booleanAttribute });

  /** Emits whenever a resizable column's width changes. */
  readonly columnResize = output<FuiTableColumnResizeEvent>();

  /** Keyboard focus mode (`'cell' | 'row_unstable' | 'composite' | 'none'`). Defaults to `'cell'`. */
  readonly focusMode = input<FuiDataGridFocusMode>('cell');

  private readonly customColumnWidths = signal<Readonly<Record<string, number>>>({});

  /** Current column widths in pixels (combining `defaultWidth` and user-resized widths). */
  readonly columnWidths = computed<Readonly<Record<string, number>>>(() => {
    const widths: Record<string, number> = {};
    for (const col of this.columns()) {
      const initial = col.defaultWidth ?? col.idealWidth;
      if (initial !== undefined) {
        widths[col.columnId] = initial;
      }
    }
    return { ...widths, ...this.customColumnWidths() };
  });

  /** Items sorted according to the current `sortState` and matching column `compare` function. */
  readonly sortedItems = computed<readonly TItem[]>(() => {
    const list = this.items();
    if (!this.sortable()) {
      return list;
    }
    const { sortColumn, sortDirection } = this.sortState();
    if (!sortColumn) {
      return list;
    }
    const col = this.columns().find((c) => c.columnId === sortColumn);
    if (!col?.compare) {
      return list;
    }
    const compare = col.compare;
    const factor = sortDirection === 'ascending' ? 1 : -1;
    return [...list].sort((a, b) => compare(a, b) * factor);
  });

  /** Row IDs for all current `items`. */
  readonly allRowIds = computed<readonly string[]>(() => {
    const getId = this.getRowId();
    return this.items().map((item, idx) => getId(item, idx));
  });

  /** Whether every row in `items` is selected. */
  readonly allRowsSelected = computed(() => {
    const ids = this.allRowIds();
    if (ids.length === 0) {
      return false;
    }
    const selected = this.selectedItems();
    return ids.every((id) => selected.includes(id));
  });

  /** Whether at least one (but not all) rows are selected. */
  readonly someRowsSelected = computed(() => {
    const ids = this.allRowIds();
    const selected = this.selectedItems();
    const count = ids.filter((id) => selected.includes(id)).length;
    return count > 0 && count < ids.length;
  });

  /** Toggles sorting on `columnId` (`ascending` -> `descending` -> `ascending`). */
  toggleColumnSort(columnId: string, _event?: Event): void {
    if (!this.sortable()) {
      return;
    }
    const current = this.sortState();
    const nextDirection =
      current.sortColumn === columnId && current.sortDirection === 'ascending'
        ? 'descending'
        : 'ascending';
    const next: FuiTableSortState = { sortColumn: columnId, sortDirection: nextDirection };
    this.sortState.set(next);
    this.sortChange.emit(next);
  }

  /** Returns whether `rowId` is currently selected. */
  isRowSelected(rowId: string): boolean {
    return this.selectedItems().includes(rowId);
  }

  /** Toggles selection for a single row according to `selectionMode`. */
  toggleRow(rowId: string, _event?: Event): void {
    const mode = this.selectionMode();
    if (!mode) {
      return;
    }
    const current = this.selectedItems();
    let next: readonly string[];
    if (mode === 'single') {
      next = current.includes(rowId) ? [] : [rowId];
    } else {
      next = current.includes(rowId) ? current.filter((id) => id !== rowId) : [...current, rowId];
    }
    this.selectedItems.set(next);
    this.selectionChange.emit(next);
  }

  /** Toggles all rows in `multiselect` mode. */
  toggleAllRows(_event?: Event): void {
    if (this.selectionMode() !== 'multiselect') {
      return;
    }
    const next = this.allRowsSelected() ? [] : [...this.allRowIds()];
    this.selectedItems.set(next);
    this.selectionChange.emit(next);
  }

  /** Updates the pixel width of a resizable column. */
  setColumnWidth(columnId: string, width: number): void {
    const min = this.getColumnMinWidth(columnId);
    const max = this.getColumnMaxWidth(columnId);
    const clamped = max !== undefined ? Math.min(max, Math.max(min, width)) : Math.max(min, width);
    this.customColumnWidths.update((prev) => ({ ...prev, [columnId]: clamped }));
    this.columnResize.emit({ columnId, width: clamped });
  }

  /** Returns the minimum pixel width for a column (defaults to `60`). */
  getColumnMinWidth(columnId: string): number {
    return this.columns().find((c) => c.columnId === columnId)?.minWidth ?? 60;
  }

  /** Returns the optional maximum pixel width for a column. */
  getColumnMaxWidth(columnId: string): number | undefined {
    return this.columns().find((c) => c.columnId === columnId)?.maxWidth;
  }

  /** @internal */
  protected onKeyDown(event: KeyboardEvent): void {
    if (this.focusMode() === 'none') {
      return;
    }

    const key = event.key;
    if (
      key !== 'ArrowRight' &&
      key !== 'ArrowLeft' &&
      key !== 'ArrowDown' &&
      key !== 'ArrowUp' &&
      key !== 'Home' &&
      key !== 'End'
    ) {
      return;
    }

    const activeCell = (event.target as HTMLElement | null)?.closest<HTMLElement>(
      GRID_CELL_SELECTOR,
    );
    if (!activeCell || activeCell.closest('fui-data-grid') !== this.hostElement) {
      return;
    }

    const rows = Array.from(this.hostElement.querySelectorAll<HTMLElement>('[role="row"]')).filter(
      (row) => row.closest('fui-data-grid') === this.hostElement,
    );

    const matrix = rows
      .map((row) => Array.from(row.querySelectorAll<HTMLElement>(GRID_CELL_SELECTOR)))
      .filter((cells) => cells.length > 0);

    let rowIndex = -1;
    let colIndex = -1;
    for (let r = 0; r < matrix.length; r++) {
      const c = matrix[r].indexOf(activeCell);
      if (c !== -1) {
        rowIndex = r;
        colIndex = c;
        break;
      }
    }
    if (rowIndex === -1 || colIndex === -1) {
      return;
    }

    const isRtl = this.isRtl();
    let targetRow = rowIndex;
    let targetCol = colIndex;

    if (key === 'ArrowRight') {
      targetCol = isRtl
        ? Math.max(0, colIndex - 1)
        : Math.min(matrix[rowIndex].length - 1, colIndex + 1);
    } else if (key === 'ArrowLeft') {
      targetCol = isRtl
        ? Math.min(matrix[rowIndex].length - 1, colIndex + 1)
        : Math.max(0, colIndex - 1);
    } else if (key === 'ArrowDown') {
      targetRow = Math.min(matrix.length - 1, rowIndex + 1);
      targetCol = Math.min(colIndex, matrix[targetRow].length - 1);
    } else if (key === 'ArrowUp') {
      targetRow = Math.max(0, rowIndex - 1);
      targetCol = Math.min(colIndex, matrix[targetRow].length - 1);
    } else if (key === 'Home') {
      if (event.ctrlKey) {
        targetRow = 0;
      }
      targetCol = 0;
    } else if (key === 'End') {
      if (event.ctrlKey) {
        targetRow = matrix.length - 1;
      }
      targetCol = matrix[targetRow].length - 1;
    }

    const targetCell = matrix[targetRow]?.[targetCol];
    if (targetCell && targetCell !== activeCell) {
      event.preventDefault();
      targetCell.focus();
    }
  }

  private isRtl(): boolean {
    return isElementRtl(this.hostElement, this.directionality);
  }
}
