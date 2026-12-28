import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import {
  FUI_DATA_GRID_CONTEXT,
  FUI_DATA_GRID_ROW_CONTEXT,
  type FuiDataGridRowContext,
  type FuiTableRowAppearance,
} from './table-context';

/** Header row group inside {@link FuiDataGrid}. */
@Component({
  selector: 'fui-data-grid-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-content.html',
  host: {
    class: 'fui-data-grid-header',
    role: 'rowgroup',
  },
})
export class FuiDataGridHeader {}

/** Body row group inside {@link FuiDataGrid}. */
@Component({
  selector: 'fui-data-grid-body',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-content.html',
  host: {
    class: 'fui-data-grid-body',
    role: 'rowgroup',
  },
})
export class FuiDataGridBody {}

/** Row inside {@link FuiDataGridHeader} or {@link FuiDataGridBody}. */
@Component({
  selector: 'fui-data-grid-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-content.html',
  providers: [
    {
      provide: FUI_DATA_GRID_ROW_CONTEXT,
      useFactory: (): FuiDataGridRowContext => {
        const row = inject(FuiDataGridRow);
        return {
          rowId: row.rowId,
          selected: row.selected,
        };
      },
    },
  ],
  host: {
    class: 'fui-data-grid-row',
    role: 'row',
    '[class.fui-data-grid-row--brand]': "resolvedAppearance() === 'brand'",
    '[class.fui-data-grid-row--neutral]': "resolvedAppearance() === 'neutral'",
    '[attr.aria-selected]': 'ariaSelected()',
    '(click)': 'onRowClick($event)',
  },
})
export class FuiDataGridRow {
  private readonly grid = inject(FUI_DATA_GRID_CONTEXT);

  /** Stable row ID for body rows. Omit for header rows. */
  readonly rowId = input<string | undefined>(undefined);

  /** Visual highlight appearance override. Defaults to `'brand'` when selected. */
  readonly appearance = input<FuiTableRowAppearance | undefined>(undefined);

  /** Whether this row is currently selected. */
  readonly selected = computed(() => {
    const id = this.rowId();
    return id !== undefined ? this.grid.isRowSelected(id) : false;
  });

  /** @internal */
  protected readonly resolvedAppearance = computed<FuiTableRowAppearance>(() => {
    const explicit = this.appearance();
    if (explicit !== undefined) {
      return explicit;
    }
    return this.selected() ? this.grid.selectionAppearance() : 'none';
  });

  /** @internal */
  protected readonly ariaSelected = computed<string | null>(() => {
    if (!this.grid.selectionMode() || this.rowId() === undefined) {
      return null;
    }
    return this.selected() ? 'true' : 'false';
  });

  /** @internal */
  protected onRowClick(event: MouseEvent): void {
    const id = this.rowId();
    if (id !== undefined && this.grid.selectionMode()) {
      this.grid.toggleRow(id, event);
    }
  }
}

/** Cell inside {@link FuiDataGridRow}. */
@Component({
  selector: 'fui-data-grid-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-content.html',
  host: {
    class: 'fui-data-grid-cell',
    role: 'gridcell',
    '[attr.tabindex]': "grid.focusMode() !== 'none' ? 0 : null",
    '[style.flex]': 'widthStyle() ? "0 0 " + widthStyle() : null',
    '[style.width]': 'widthStyle()',
  },
})
export class FuiDataGridCell {
  /** @internal */
  protected readonly grid = inject(FUI_DATA_GRID_CONTEXT);

  /** Optional column ID to synchronize width when `resizableColumns` is enabled. */
  readonly columnId = input<string | undefined>(undefined);

  /** @internal */
  protected readonly widthStyle = computed<string | null>(() => {
    const id = this.columnId();
    if (!id) {
      return null;
    }
    const px = this.grid.columnWidths()[id];
    return px !== undefined ? `${px}px` : null;
  });
}
