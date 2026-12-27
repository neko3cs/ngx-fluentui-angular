import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiDataGrid,
  FuiDataGridBody,
  FuiDataGridCell,
  FuiDataGridHeader,
  FuiDataGridHeaderCell,
  FuiDataGridRow,
  FuiDataGridSelectionCell,
  FuiTable,
  FuiTableBody,
  FuiTableCell,
  FuiTableCellActions,
  FuiTableCellLayout,
  type FuiTableColumnDefinition,
  FuiTableHeader,
  FuiTableHeaderCell,
  FuiTableRow,
  type FuiTableSelectionMode,
  type FuiTableSortState,
} from '@neko3cs/ngx-fluentui-angular/table';
import { DemoLocaleService } from '../../demo-locale.service';

interface FileItem {
  readonly id: string;
  readonly file: string;
  readonly author: string;
  readonly updated: string;
  readonly sizeKb: number;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuiButton,
    FuiTable,
    FuiTableHeader,
    FuiTableHeaderCell,
    FuiTableBody,
    FuiTableRow,
    FuiTableCell,
    FuiTableCellLayout,
    FuiTableCellActions,
    FuiDataGrid,
    FuiDataGridHeader,
    FuiDataGridHeaderCell,
    FuiDataGridBody,
    FuiDataGridRow,
    FuiDataGridCell,
    FuiDataGridSelectionCell,
  ],
  selector: 'app-table-demo-page',
  templateUrl: './table-demo.page.html',
})
export class TableDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly selectionMode = signal<FuiTableSelectionMode>('multiselect');
  protected readonly selectedItems = signal<readonly string[]>(['f1']);
  protected readonly sortState = signal<FuiTableSortState>({
    sortColumn: 'file',
    sortDirection: 'ascending',
  });

  protected readonly items: readonly FileItem[] = [
    { id: 'f1', file: 'Quarterly Report.docx', author: 'Aoi Sato', updated: '2h ago', sizeKb: 420 },
    { id: 'f2', file: 'Architecture.md', author: 'Kenji Tanaka', updated: 'Yesterday', sizeKb: 84 },
    { id: 'f3', file: 'Roadmap 2026.xlsx', author: 'Mina Suzuki', updated: '3d ago', sizeKb: 1280 },
    {
      id: 'f4',
      file: 'Design Tokens.json',
      author: 'Ren Takahashi',
      updated: '1w ago',
      sizeKb: 52,
    },
  ];

  protected readonly columns: readonly FuiTableColumnDefinition<FileItem>[] = [
    {
      columnId: 'file',
      compare: (a, b) => a.file.localeCompare(b.file),
      defaultWidth: 220,
      minWidth: 120,
    },
    {
      columnId: 'author',
      compare: (a, b) => a.author.localeCompare(b.author),
      defaultWidth: 160,
      minWidth: 100,
    },
    {
      columnId: 'size',
      compare: (a, b) => a.sizeKb - b.sizeKb,
      defaultWidth: 110,
      minWidth: 80,
    },
  ];

  protected readonly getRowId = (item: FileItem) => item.id;

  protected toggleSelectionMode(): void {
    this.selectionMode.update((m) => (m === 'multiselect' ? 'single' : 'multiselect'));
    this.selectedItems.set([]);
  }
}
