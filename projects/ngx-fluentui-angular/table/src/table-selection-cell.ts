import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
  output,
} from '@angular/core';
import { FUI_TABLE_CONTEXT } from './table-context';

/**
 * Fluent 2 TableSelectionCell following `@fluentui/react-table` v9.
 *
 * Renders a checkbox (supporting `'mixed'` indeterminate state) or radio selection indicator.
 */
@Component({
  selector: 'td[fuiTableSelectionCell], th[fuiTableSelectionCell], fui-table-selection-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-selection-cell.html',
  host: {
    class: 'fui-table-selection-cell',
    '[class.fui-table-selection-cell--subtle]': 'subtle() && checked() === false',
    '[class.fui-table-selection-cell--invisible]': 'invisible()',
    '[attr.role]': "table?.noNativeElements() ? 'cell' : null",
  },
})
export class FuiTableSelectionCell {
  /** @internal */
  protected readonly table = inject(FUI_TABLE_CONTEXT, { optional: true });

  /** Selection indicator type (`'checkbox' | 'radio'`). Defaults to `'checkbox'`. */
  readonly type = input<'checkbox' | 'radio'>('checkbox');

  /** Selection state (`boolean | 'mixed'`). Defaults to `false`. */
  readonly checked = input<boolean | 'mixed'>(false);

  /** Hides unchecked indicators until row hover/focus. */
  readonly subtle = input(false, { transform: booleanAttribute });

  /** Visually hides and disables pointer interaction (e.g. header cell in single-select mode). */
  readonly invisible = input(false, { transform: booleanAttribute });

  /** Accessible label for the selection control. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  /** Emits when the selection control is clicked. */
  readonly selectionChange = output<Event>();

  /** @internal */
  protected onControlClick(event: MouseEvent): void {
    event.stopPropagation();
    this.selectionChange.emit(event);
  }
}
