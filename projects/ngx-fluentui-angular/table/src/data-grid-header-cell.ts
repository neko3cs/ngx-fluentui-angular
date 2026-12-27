import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { FUI_DATA_GRID_CONTEXT, type FuiTableSortDirection } from './table-context';
import { FuiTableResizeHandle } from './table-resize-handle';

/**
 * Fluent 2 DataGridHeaderCell following `@fluentui/react-table` v9.
 *
 * Connects to `FuiDataGrid` for sorting (`aria-sort`, click/Enter/Space toggle),
 * column width synchronization, and optional `FuiTableResizeHandle`.
 */
@Component({
  selector: 'fui-data-grid-header-cell',
  imports: [FuiTableResizeHandle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './data-grid-header-cell.html',
  host: {
    class: 'fui-data-grid-header-cell fui-table-header-cell',
    role: 'columnheader',
    '[class.fui-table-header-cell--sortable]': 'sortable()',
    '[attr.aria-sort]': 'ariaSort()',
    '[attr.tabindex]': "grid.focusMode() !== 'none' ? 0 : null",
    '[style.flex]': 'widthStyle() ? "0 0 " + widthStyle() : null',
    '[style.width]': 'widthStyle()',
    '(click)': 'onActivate($event)',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class FuiDataGridHeaderCell {
  /** @internal */
  protected readonly grid = inject(FUI_DATA_GRID_CONTEXT);

  /** Column ID matching an entry in `FuiDataGrid.columns`. */
  readonly columnId = input.required<string>();

  /** @internal */
  protected readonly sortable = this.grid.sortable;

  /** @internal */
  protected readonly resizable = this.grid.resizableColumns;

  /** @internal */
  protected readonly sortDirection = computed<FuiTableSortDirection | undefined>(() => {
    const state = this.grid.sortState();
    return state.sortColumn === this.columnId() ? state.sortDirection : undefined;
  });

  /** @internal */
  protected readonly ariaSort = computed<string | null>(() => {
    if (!this.sortable()) {
      return null;
    }
    return this.sortDirection() ?? 'none';
  });

  /** @internal */
  protected readonly widthStyle = computed<string | null>(() => {
    const px = this.grid.columnWidths()[this.columnId()];
    return px !== undefined ? `${px}px` : null;
  });

  /** @internal */
  protected onActivate(event: Event): void {
    if (this.sortable()) {
      this.grid.toggleColumnSort(this.columnId(), event);
    }
  }

  /** @internal */
  protected onKeyDown(event: KeyboardEvent): void {
    if ((event.key === 'Enter' || event.key === ' ') && this.sortable()) {
      event.preventDefault();
      this.grid.toggleColumnSort(this.columnId(), event);
    }
  }
}
