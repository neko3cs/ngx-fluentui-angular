import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  FuiTable,
  FuiTableBody,
  FuiTableCell,
  FuiTableCellLayout,
  FuiTableHeader,
  FuiTableHeaderCell,
  FuiTableRow,
} from '@neko3cs/ngx-fluentui-angular/table';
import { TABLE_SAMPLE_ITEMS, TABLE_SIZES } from './table-options';
import { TablePlayground } from './table-playground';

@Component({
  selector: 'sb-table-matrix',
  imports: [
    FuiTable,
    FuiTableHeader,
    FuiTableHeaderCell,
    FuiTableBody,
    FuiTableRow,
    FuiTableCell,
    FuiTableCellLayout,
    TablePlayground,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './table-matrix.html',
})
export class TableMatrix {
  protected readonly sizes = TABLE_SIZES;
  protected readonly previewItems = TABLE_SAMPLE_ITEMS.slice(0, 2);
}
