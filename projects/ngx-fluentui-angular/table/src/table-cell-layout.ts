import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core';

/**
 * Fluent 2 TableCellLayout following `@fluentui/react-table` v9.
 *
 * Arranges optional leading `[fuiTableCellMedia]`, primary text, and optional `[fuiTableCellDescription]`.
 */
@Component({
  selector: 'fui-table-cell-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-cell-layout.html',
  host: {
    class: 'fui-table-cell-layout',
    '[class.fui-table-cell-layout--truncate]': 'truncate()',
    '[class.fui-table-cell-layout--primary]': "appearance() === 'primary'",
  },
})
export class FuiTableCellLayout {
  /** Truncates overflowing primary text with ellipsis. */
  readonly truncate = input(false, { transform: booleanAttribute });

  /** Emphasizes the primary column (`'normal' | 'primary'`). Defaults to `'normal'`. */
  readonly appearance = input<'normal' | 'primary'>('normal');
}
