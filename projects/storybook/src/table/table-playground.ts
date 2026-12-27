import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import {
  FuiDataGrid,
  FuiDataGridBody,
  FuiDataGridCell,
  FuiDataGridHeader,
  FuiDataGridHeaderCell,
  FuiDataGridRow,
  FuiDataGridSelectionCell,
  FuiTableCellLayout,
  type FuiTableColumnDefinition,
  type FuiTableSelectionMode,
} from '@neko3cs/ngx-fluentui-angular/table';
import {
  TABLE_SAMPLE_ITEMS,
  type TableSampleItem,
  type TableSelectionModeOption,
  type TableSizeOption,
} from './table-options';

@Component({
  selector: 'sb-table-playground',
  imports: [
    FuiDataGrid,
    FuiDataGridHeader,
    FuiDataGridHeaderCell,
    FuiDataGridBody,
    FuiDataGridRow,
    FuiDataGridCell,
    FuiDataGridSelectionCell,
    FuiTableCellLayout,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './table-playground.html',
})
export class TablePlayground {
  readonly size = input<TableSizeOption>('medium');
  readonly sortable = input(true);
  readonly selectionMode = input<TableSelectionModeOption>('multiselect');
  readonly subtleSelection = input(false);

  protected readonly resolvedSelectionMode = computed<FuiTableSelectionMode | undefined>(() => {
    const mode = this.selectionMode();
    return mode === 'none' ? undefined : mode;
  });

  protected readonly items = TABLE_SAMPLE_ITEMS;
  protected readonly selectedItems = signal<readonly string[]>(['f1']);

  protected readonly columns: readonly FuiTableColumnDefinition<TableSampleItem>[] = [
    { columnId: 'file', compare: (a, b) => a.file.localeCompare(b.file) },
    { columnId: 'author', compare: (a, b) => a.author.localeCompare(b.author) },
    { columnId: 'size', compare: (a, b) => a.sizeKb - b.sizeKb },
  ];

  protected readonly getRowId = (item: TableSampleItem) => item.id;
}
