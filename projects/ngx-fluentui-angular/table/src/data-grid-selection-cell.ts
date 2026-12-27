import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { FUI_DATA_GRID_CONTEXT, FUI_DATA_GRID_ROW_CONTEXT } from './table-context';

/**
 * Fluent 2 DataGridSelectionCell following `@fluentui/react-table` v9.
 *
 * Automatically binds to select-all in header rows and row selection in body rows.
 */
@Component({
  selector: 'fui-data-grid-selection-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './data-grid-selection-cell.html',
  host: {
    class: 'fui-data-grid-selection-cell',
    '[attr.role]': "isHeader() ? 'columnheader' : 'gridcell'",
    '[attr.tabindex]': "grid.focusMode() !== 'none' ? 0 : null",
    '[class.fui-data-grid-selection-cell--subtle]': 'isSubtle()',
    '[class.fui-data-grid-selection-cell--invisible]': 'invisible()',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class FuiDataGridSelectionCell {
  /** @internal */
  protected readonly grid = inject(FUI_DATA_GRID_CONTEXT);
  private readonly row = inject(FUI_DATA_GRID_ROW_CONTEXT, { optional: true });

  /** Accessible label override for the selection control. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  /** @internal */
  protected readonly isHeader = computed(() => this.row?.rowId() === undefined);

  /** @internal */
  protected readonly indicatorType = computed<'checkbox' | 'radio'>(() =>
    this.grid.selectionMode() === 'single' ? 'radio' : 'checkbox',
  );

  /** @internal */
  protected readonly invisible = computed(
    () => this.isHeader() && this.grid.selectionMode() === 'single',
  );

  /** @internal */
  protected readonly checked = computed<boolean | 'mixed'>(() => {
    if (this.isHeader()) {
      if (this.grid.allRowsSelected()) {
        return true;
      }
      if (this.grid.someRowsSelected()) {
        return 'mixed';
      }
      return false;
    }
    return this.row?.selected() ?? false;
  });

  /** @internal */
  protected readonly isSubtle = computed(
    () => this.grid.subtleSelection() && this.checked() === false,
  );

  /** @internal */
  protected readonly resolvedAriaLabel = computed(() => {
    const label = this.ariaLabel();
    if (label) {
      return label;
    }
    if (this.isHeader()) {
      return 'Select all rows';
    }
    return this.indicatorType() === 'radio' ? 'Select row' : 'Toggle row selection';
  });

  /** @internal */
  protected onClick(event: MouseEvent): void {
    event.stopPropagation();
    this.triggerToggle(event);
  }

  /** @internal */
  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.triggerToggle(event);
    }
  }

  private triggerToggle(event: Event): void {
    if (this.invisible()) {
      return;
    }
    const id = this.row?.rowId();
    if (id === undefined) {
      this.grid.toggleAllRows(event);
    } else {
      this.grid.toggleRow(id, event);
    }
  }
}
