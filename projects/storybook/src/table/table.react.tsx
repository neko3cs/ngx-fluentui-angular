import {
  createTableColumn,
  DataGrid,
  DataGridBody,
  DataGridCell,
  DataGridHeader,
  DataGridHeaderCell,
  DataGridRow,
  Table,
  TableBody,
  TableCell,
  TableCellLayout,
  TableHeader,
  TableHeaderCell,
  TableRow,
  type TableColumnDefinition,
} from '@fluentui/react-components';
import {
  TABLE_SAMPLE_ITEMS,
  type TableSampleItem,
  type TableSelectionModeOption,
  type TableSizeOption,
} from './table-options';

export interface ReactTablePlaygroundProps {
  size: TableSizeOption;
  sortable: boolean;
  selectionMode: TableSelectionModeOption;
  subtleSelection: boolean;
}

const columns: TableColumnDefinition<TableSampleItem>[] = [
  createTableColumn<TableSampleItem>({
    columnId: 'file',
    compare: (a, b) => a.file.localeCompare(b.file),
    renderHeaderCell: () => 'File',
    renderCell: (item) => <TableCellLayout>{item.file}</TableCellLayout>,
  }),
  createTableColumn<TableSampleItem>({
    columnId: 'author',
    compare: (a, b) => a.author.localeCompare(b.author),
    renderHeaderCell: () => 'Author',
    renderCell: (item) => <TableCellLayout>{item.author}</TableCellLayout>,
  }),
  createTableColumn<TableSampleItem>({
    columnId: 'size',
    compare: (a, b) => a.sizeKb - b.sizeKb,
    renderHeaderCell: () => 'Size',
    renderCell: (item) => <TableCellLayout>{item.sizeKb} KB</TableCellLayout>,
  }),
];

export function ReactTablePlayground({
  size,
  sortable,
  selectionMode,
  subtleSelection,
}: ReactTablePlaygroundProps) {
  return (
    <DataGrid
      items={[...TABLE_SAMPLE_ITEMS]}
      columns={columns}
      size={size}
      sortable={sortable}
      selectionMode={selectionMode === 'none' ? undefined : selectionMode}
      subtleSelection={subtleSelection}
      getRowId={(item) => item.id}
      defaultSelectedItems={selectionMode === 'none' ? undefined : new Set(['f1'])}
      aria-label="Files data grid"
    >
      <DataGridHeader>
        <DataGridRow
          selectionCell={
            selectionMode === 'multiselect'
              ? { checkboxIndicator: { 'aria-label': 'Select all rows' } }
              : undefined
          }
        >
          {({ renderHeaderCell }) => <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>}
        </DataGridRow>
      </DataGridHeader>
      <DataGridBody<TableSampleItem>>
        {({ item, rowId }) => (
          <DataGridRow<TableSampleItem>
            key={rowId}
            selectionCell={
              selectionMode !== 'none'
                ? { checkboxIndicator: { 'aria-label': 'Select row' } }
                : undefined
            }
          >
            {({ renderCell }) => <DataGridCell>{renderCell(item)}</DataGridCell>}
          </DataGridRow>
        )}
      </DataGridBody>
    </DataGrid>
  );
}

export function ReactTableMatrix() {
  return (
    <div className="sb-stack">
      <div className="sb-section">
        <span className="sb-section-label">Table Sizes (extra-small / small / medium)</span>
        {(['extra-small', 'small', 'medium'] as const).map((size) => (
          <Table key={size} size={size} aria-label={`${size} table`}>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>File ({size})</TableHeaderCell>
                <TableHeaderCell>Author</TableHeaderCell>
                <TableHeaderCell>Updated</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {TABLE_SAMPLE_ITEMS.slice(0, 2).map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <TableCellLayout>{item.file}</TableCellLayout>
                  </TableCell>
                  <TableCell>{item.author}</TableCell>
                  <TableCell>{item.updated}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ))}
      </div>

      <div className="sb-section">
        <span className="sb-section-label">DataGrid (sortable + multiselect)</span>
        <ReactTablePlayground
          size="medium"
          sortable={true}
          selectionMode="multiselect"
          subtleSelection={false}
        />
      </div>
    </div>
  );
}
