import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import {
  FUI_TABLE_CONTEXT,
  type FuiTableContext,
  type FuiTableRowAppearance,
  type FuiTableSize,
} from './table-context';

/**
 * Fluent 2 Table following `@fluentui/react-table` v9.
 *
 * Apply to `<table fuiTable>` (native HTML table) or `<fui-table>` (flex layout).
 */
@Component({
  selector: 'table[fuiTable], fui-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './table.css',
  templateUrl: './table-content.html',
  providers: [
    {
      provide: FUI_TABLE_CONTEXT,
      useFactory: (): FuiTableContext => {
        const table = inject(FuiTable);
        return {
          size: table.size,
          sortable: table.sortable,
          noNativeElements: table.noNativeElements,
        };
      },
    },
  ],
  host: {
    class: 'fui-table',
    '[class.fui-table--small]': "size() === 'small'",
    '[class.fui-table--extra-small]': "size() === 'extra-small'",
    '[class.fui-table--flex]': 'noNativeElements()',
    '[attr.role]': "noNativeElements() ? 'table' : null",
  },
})
export class FuiTable {
  /** Row density (`'medium' | 'small' | 'extra-small'`). Defaults to `'medium'`. */
  readonly size = input<FuiTableSize>('medium');

  /** Enables sortable styling and `aria-sort` defaults on child header cells. */
  readonly sortable = input(false, { transform: booleanAttribute });

  /** Uses flex layout and ARIA table roles instead of native `<table>` elements. */
  readonly noNativeElements = input(false, { transform: booleanAttribute });
}

/** Header row group for {@link FuiTable}. */
@Component({
  selector: 'thead[fuiTableHeader], fui-table-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-content.html',
  host: {
    class: 'fui-table-header',
    '[attr.role]': "table?.noNativeElements() ? 'rowgroup' : null",
  },
})
export class FuiTableHeader {
  /** @internal */
  protected readonly table = inject(FUI_TABLE_CONTEXT, { optional: true });
}

/** Body row group for {@link FuiTable}. */
@Component({
  selector: 'tbody[fuiTableBody], fui-table-body',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-content.html',
  host: {
    class: 'fui-table-body',
    '[attr.role]': "table?.noNativeElements() ? 'rowgroup' : null",
  },
})
export class FuiTableBody {
  /** @internal */
  protected readonly table = inject(FUI_TABLE_CONTEXT, { optional: true });
}

/** Row inside {@link FuiTable}. */
@Component({
  selector: 'tr[fuiTableRow], fui-table-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-content.html',
  host: {
    class: 'fui-table-row',
    '[class.fui-table-row--brand]': "appearance() === 'brand'",
    '[class.fui-table-row--neutral]': "appearance() === 'neutral'",
    '[attr.role]': "table?.noNativeElements() ? 'row' : null",
    '[attr.aria-selected]': "selected() === undefined ? null : (selected() ? 'true' : 'false')",
  },
})
export class FuiTableRow {
  /** @internal */
  protected readonly table = inject(FUI_TABLE_CONTEXT, { optional: true });

  /** Row highlight appearance (`'none' | 'brand' | 'neutral'`). Defaults to `'none'`. */
  readonly appearance = input<FuiTableRowAppearance>('none');

  /** Optional selection state exposed as `aria-selected`. */
  readonly selected = input<boolean | undefined>(undefined);
}

/** Data cell inside {@link FuiTableRow}. */
@Component({
  selector: 'td[fuiTableCell], fui-table-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-content.html',
  host: {
    class: 'fui-table-cell',
    '[attr.role]': "table?.noNativeElements() ? 'cell' : null",
  },
})
export class FuiTableCell {
  /** @internal */
  protected readonly table = inject(FUI_TABLE_CONTEXT, { optional: true });
}

/** Hover/focus action container inside {@link FuiTableCell} or {@link FuiDataGridCell}. */
@Component({
  selector: 'fui-table-cell-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-content.html',
  host: {
    class: 'fui-table-cell-actions',
    '[class.fui-table-cell-actions--visible]': 'visible()',
  },
})
export class FuiTableCellActions {
  /** Keeps the actions visible regardless of hover/focus state. */
  readonly visible = input(false, { transform: booleanAttribute });
}
