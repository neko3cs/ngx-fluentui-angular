import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { FUI_FIELD_CONTEXT } from '@neko3cs/ngx-fluentui-angular/field';

/** Color variant for {@link FuiProgressBar}, matching `@fluentui/react-components` v9. */
export type FuiProgressBarColor = 'brand' | 'success' | 'warning' | 'error';

/** Corner shape for {@link FuiProgressBar}. */
export type FuiProgressBarShape = 'rounded' | 'square';

/** Thickness variant for {@link FuiProgressBar}. */
export type FuiProgressBarThickness = 'medium' | 'large';

/**
 * Fluent 2 ProgressBar following `@fluentui/react-components` v9. It is indeterminate while `value`
 * is not set. Name it with `aria-label`, or place it in `<fui-field>`, which also provides the
 * description and the color of the validation state.
 */
@Component({
  selector: 'fui-progress-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './progress-bar.css',
  templateUrl: './progress-bar.html',
  host: {
    role: 'progressbar',
    '[class]': "'fui-progress-bar fui-progress-bar--' + resolvedColor()",
    '[class.fui-progress-bar--large]': "thickness() === 'large'",
    '[class.fui-progress-bar--square]': "shape() === 'square'",
    '[class.fui-progress-bar--indeterminate]': 'percent() === null',
    '[attr.aria-valuemin]': "percent() === null ? null : '0'",
    '[attr.aria-valuemax]': 'percent() === null ? null : max()',
    '[attr.aria-valuenow]': 'percent() === null ? null : value()',
    '[attr.aria-labelledby]': 'ariaLabelledBy() ?? field?.labelId() ?? null',
    '[attr.aria-describedby]': 'ariaDescribedBy() ?? field?.ariaDescribedBy() ?? null',
  },
})
export class FuiProgressBar {
  protected readonly field = inject(FUI_FIELD_CONTEXT, { optional: true });

  /** Completed amount between 0 and `max`. Indeterminate when not set. */
  readonly value = input<number | undefined, unknown>(undefined, {
    transform: (value) => (value == null || value === '' ? undefined : numberAttribute(value)),
  });

  /** Amount that means completion. Defaults to `1`. */
  readonly max = input(1, { transform: numberAttribute });

  /** Thickness. Defaults to `'medium'`. */
  readonly thickness = input<FuiProgressBarThickness>('medium');

  /** Corner shape. Defaults to `'rounded'`. */
  readonly shape = input<FuiProgressBarShape>('rounded');

  /** Color. Defaults to the validation state of the enclosing `<fui-field>`, else `'brand'`. */
  readonly color = input<FuiProgressBarColor | undefined>(undefined);

  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: 'aria-describedby' });

  protected readonly resolvedColor = computed<FuiProgressBarColor>(() => {
    const state = this.field?.validationState() ?? 'none';
    return this.color() ?? (state === 'none' ? 'brand' : state);
  });

  protected readonly percent = computed(() => {
    const value = this.value();
    if (value === undefined) {
      return null;
    }
    return this.max() > 0 ? Math.min(100, Math.max(0, (value / this.max()) * 100)) : 0;
  });
}
