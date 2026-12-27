import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';

/** Size variant for {@link FuiSlider}, matching `@fluentui/react-components` v9. */
export type FuiSliderSize = 'small' | 'medium';

const optionalNumber = (value: unknown): number | undefined =>
  value == null || value === '' ? undefined : numberAttribute(value);

/**
 * Fluent 2 Slider following `@fluentui/react-components` v9, implementing the Signal Forms
 * `FormValueControl<number>` contract (usable with `[formField]` or standalone `[(value)]`).
 *
 * Renders a native `<input type="range">`, so arrow / Page / Home / End keys and the value ARIA
 * attributes are native. Signal Forms `min()` / `max()` rules set `min` and `max` automatically.
 */
@Component({
  selector: 'fui-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './slider.css',
  templateUrl: './slider.html',
  host: {
    class: 'fui-slider',
    '[class.fui-slider--small]': "resolvedSize() === 'small'",
    '[class.fui-slider--vertical]': 'vertical()',
    '[class.fui-slider--disabled]': 'disabled()',
    '[class.fui-slider--stepped]': 'step() !== undefined',
    '[style.--fui-slider-direction]': 'direction()',
    '[style.--fui-slider-progress]': "percent() + '%'",
    '[style.--fui-slider-step]': "stepPercent() + '%'",
  },
})
export class FuiSlider extends FuiFormControlBase implements FormValueControl<number> {
  private readonly directionality = inject(Directionality);
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>('nativeInput');

  /** Current value (two-way bindable; synced by `[formField]`). */
  readonly value = model<number>(0);

  /** Minimum value. Defaults to `0`. */
  readonly min = input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  /** Maximum value. Defaults to `100`. */
  readonly max = input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  /** Step between values. When set, marks are drawn on the rail. Defaults to `1` without marks. */
  readonly step = input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  /** Renders the slider vertically, with the minimum at the bottom. */
  readonly vertical = input(false, { transform: booleanAttribute });

  /** Size. Falls back to `'small'` when the enclosing `<fui-field>` is `'small'`, else `'medium'`. */
  readonly size = input<FuiSliderSize | undefined>(undefined);

  /** Human-readable value for assistive technologies (`aria-valuetext`). */
  readonly valueText = input<string>('');

  protected readonly resolvedMin = computed(() => this.min() ?? 0);
  protected readonly resolvedMax = computed(() => this.max() ?? 100);
  protected readonly resolvedSize = computed<FuiSliderSize>(
    () => this.size() ?? (this.fieldContext?.size() === 'small' ? 'small' : 'medium'),
  );
  protected readonly percent = computed(() => {
    const range = this.resolvedMax() - this.resolvedMin();
    const percent = range > 0 ? ((this.value() - this.resolvedMin()) / range) * 100 : 0;
    return Math.min(100, Math.max(0, percent));
  });
  protected readonly stepPercent = computed(() => {
    const range = this.resolvedMax() - this.resolvedMin();
    return range > 0 ? ((this.step() ?? 0) * 100) / range : 0;
  });
  protected readonly direction = computed(() => {
    if (this.vertical()) {
      return '0deg';
    }
    return this.directionality.valueSignal() === 'rtl' ? '-90deg' : '90deg';
  });

  constructor() {
    super();
    // The native input clamps its value to min / max, so write it after those attributes.
    afterRenderEffect(() => {
      this.resolvedMin();
      this.resolvedMax();
      this.step();
      this.nativeInput().nativeElement.value = String(this.value());
    });
  }

  /** Focuses the inner native `<input>`. */
  override focus(options?: FocusOptions): void {
    this.nativeInput().nativeElement.focus(options);
  }

  protected onInput(event: Event): void {
    const native = event.target as HTMLInputElement;
    if (this.readonly()) {
      // Native `readonly` is not honored by range inputs, so restore the value.
      native.value = String(this.value());
      return;
    }
    this.value.set(native.valueAsNumber);
  }
}
