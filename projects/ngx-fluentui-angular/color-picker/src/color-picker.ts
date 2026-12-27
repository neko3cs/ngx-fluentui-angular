import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
  model,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FUI_COLOR_PICKER_CONTEXT,
  type FuiColorPickerContext,
  type FuiColorPickerShape,
} from './color-picker-context';
import { DEFAULT_HSV_COLOR, type FuiHsvColor, normalizeHsvColor } from './color-utils';

/**
 * Fluent 2 ColorPicker following `@fluentui/react-color-picker` v9, implementing the Signal Forms
 * `FormValueControl<FuiHsvColor>` contract (usable with `[formField]` or standalone `[(value)]`).
 *
 * Shares the HSV color, `shape`, `disabled`, and `readonly` state with child {@link FuiColorArea},
 * {@link FuiColorSlider}, and {@link FuiAlphaSlider} components via DI.
 */
@Component({
  selector: 'fui-color-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './color-picker.css',
  templateUrl: './color-picker.html',
  providers: [
    {
      provide: FUI_COLOR_PICKER_CONTEXT,
      useFactory: (): FuiColorPickerContext => {
        const picker = inject(FuiColorPicker);
        return {
          color: picker.normalizedValue,
          shape: picker.shape,
          disabled: picker.disabled,
          readonly: picker.readonly,
          updateColor: (next) => picker.updateColor(next),
          markTouched: () => picker.touch.emit(),
        };
      },
    },
  ],
  host: {
    class: 'fui-color-picker',
    '[class.fui-color-picker--disabled]': 'disabled()',
    '[class.fui-color-picker--readonly]': 'readonly()',
    '[class.fui-color-picker--invalid]': 'resolvedInvalid()',
  },
})
export class FuiColorPicker extends FuiFormControlBase implements FormValueControl<FuiHsvColor> {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected override readonly labelable = false;

  /** Current HSV color (two-way bindable; synced by `[formField]`). */
  readonly value = model<FuiHsvColor>(DEFAULT_HSV_COLOR);

  /** Corner shape shared with child controls. Defaults to `'rounded'`. */
  readonly shape = input<FuiColorPickerShape>('rounded');

  /** @internal */
  readonly normalizedValue = computed(() => normalizeHsvColor(this.value()));

  /** Focuses the first focusable slider input inside the picker. */
  override focus(options?: FocusOptions): void {
    const target = this.hostElement.querySelector<HTMLElement>(
      'input[type="range"]:not(:disabled)',
    );
    target?.focus(options);
  }

  /** @internal */
  updateColor(next: FuiHsvColor): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.value.set(normalizeHsvColor(next));
  }

  protected onFocusOut(event: FocusEvent): void {
    const nextTarget = event.relatedTarget as Node | null;
    if (!nextTarget || !this.hostElement.contains(nextTarget)) {
      this.touch.emit();
    }
  }
}
