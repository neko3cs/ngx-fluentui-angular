import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core';

/** Size variant for {@link FuiLabel}, matching `@fluentui/react-components` v9. */
export type FuiLabelSize = 'small' | 'medium' | 'large';

/** Font weight for {@link FuiLabel}. */
export type FuiLabelWeight = 'regular' | 'semibold';

/**
 * Fluent 2 Label following `@fluentui/react-components` v9, applied to a native `<label>` so
 * `for` and implicit association keep working.
 */
@Component({
  selector: 'label[fuiLabel]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './label.css',
  templateUrl: './label.html',
  host: {
    class: 'fui-label',
    '[class.fui-label--small]': "size() === 'small'",
    '[class.fui-label--large]': "size() === 'large'",
    '[class.fui-label--semibold]': "weight() === 'semibold'",
    '[class.fui-label--disabled]': 'disabled()',
  },
})
export class FuiLabel {
  /** Size. Defaults to `'medium'`. `'large'` is always semibold. */
  readonly size = input<FuiLabelSize>('medium');

  /** Font weight. Defaults to `'regular'`. */
  readonly weight = input<FuiLabelWeight>('regular');

  /** Shows a required indicator (`*`) after the label. Set `required` on the control as well. */
  readonly required = input(false, { transform: booleanAttribute });

  /** Renders the label as disabled. */
  readonly disabled = input(false, { transform: booleanAttribute });
}
