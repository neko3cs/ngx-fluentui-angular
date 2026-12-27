import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
} from '@angular/core';
import { FUI_SWATCH_PICKER_CONTEXT } from './swatch-picker-context';

/**
 * Row container (`role="row"`) for grid-layout {@link FuiSwatchPicker}.
 */
@Component({
  selector: 'fui-swatch-picker-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './swatch-picker-row.html',
  host: {
    class: 'fui-swatch-picker-row',
    role: 'row',
    '[class.fui-swatch-picker-row--spacing-small]': "spacing() === 'small'",
  },
})
export class FuiSwatchPickerRow {
  private readonly ctx = inject(FUI_SWATCH_PICKER_CONTEXT, { optional: true });
  protected readonly spacing = computed(() => this.ctx?.spacing() ?? 'medium');
}
