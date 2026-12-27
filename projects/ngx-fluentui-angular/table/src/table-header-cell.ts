import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { FUI_TABLE_CONTEXT, type FuiTableSortDirection } from './table-context';

/**
 * Fluent 2 TableHeaderCell following `@fluentui/react-table` v9.
 *
 * Displays column header text with optional sort indicator (`sortDirection`) and `aria-sort`.
 */
@Component({
  selector: 'th[fuiTableHeaderCell], fui-table-header-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-header-cell.html',
  host: {
    class: 'fui-table-header-cell',
    '[class.fui-table-header-cell--sortable]': 'resolvedSortable()',
    '[attr.role]': "table?.noNativeElements() ? 'columnheader' : null",
    '[attr.aria-sort]': 'resolvedAriaSort()',
  },
})
export class FuiTableHeaderCell {
  /** @internal */
  protected readonly table = inject(FUI_TABLE_CONTEXT, { optional: true });

  /** Marks this column as sortable; inherits from parent `FuiTable` when omitted. */
  readonly sortable = input<boolean | undefined>(undefined);

  /** Current sort direction (`'ascending' | 'descending'`). */
  readonly sortDirection = input<FuiTableSortDirection | undefined>(undefined);

  /** @internal */
  protected readonly resolvedSortable = computed(
    () => this.sortable() ?? this.table?.sortable() ?? false,
  );

  /** @internal */
  protected readonly resolvedAriaSort = computed<string | null>(() => {
    const dir = this.sortDirection();
    if (dir) {
      return dir;
    }
    return this.resolvedSortable() ? 'none' : null;
  });
}
