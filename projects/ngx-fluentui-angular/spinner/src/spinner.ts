import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';

/** Color variant for {@link FuiSpinner}, matching `@fluentui/react-components` v9. */
export type FuiSpinnerAppearance = 'primary' | 'inverted';

/** Size variant for {@link FuiSpinner}. */
export type FuiSpinnerSize =
  | 'extra-tiny'
  | 'tiny'
  | 'extra-small'
  | 'small'
  | 'medium'
  | 'large'
  | 'extra-large'
  | 'huge';

/** Label placement for {@link FuiSpinner}. */
export type FuiSpinnerLabelPosition = 'above' | 'below' | 'before' | 'after';

/**
 * Fluent 2 Spinner following `@fluentui/react-components` v9. Name it with `label`, or `aria-label`
 * when no text should be visible.
 */
@Component({
  selector: 'fui-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './spinner.css',
  templateUrl: './spinner.html',
  host: {
    role: 'progressbar',
    '[class]': "'fui-spinner fui-spinner--' + size() + ' fui-spinner--label-' + labelPosition()",
    '[class.fui-spinner--inverted]': "appearance() === 'inverted'",
    '[attr.aria-labelledby]': 'labelledBy()',
  },
})
export class FuiSpinner {
  protected readonly labelId = inject(FuiIdGenerator).next('spinner');

  /** Color. Use `'inverted'` on dark or brand backgrounds. Defaults to `'primary'`. */
  readonly appearance = input<FuiSpinnerAppearance>('primary');

  /** Size. Defaults to `'medium'`. */
  readonly size = input<FuiSpinnerSize>('medium');

  /** Label text. */
  readonly label = input<string>('');

  /** Label placement. Defaults to `'after'`. */
  readonly labelPosition = input<FuiSpinnerLabelPosition>('after');

  /**
   * Milliseconds before the spinner and label are shown, e.g. to skip them for short operations.
   * Defaults to `0`.
   */
  readonly delay = input(0, { transform: numberAttribute });

  private readonly isDelayOver = signal(false);
  protected readonly isShown = computed(() => !(this.delay() > 0) || this.isDelayOver());
  protected readonly labelledBy = computed(() =>
    this.label() && this.isShown() ? this.labelId : null,
  );

  constructor() {
    // Not run on the server, where the timer would delay the response.
    afterRenderEffect((onCleanup) => {
      const delay = this.delay();
      if (delay > 0) {
        const timer = setTimeout(() => this.isDelayOver.set(true), delay);
        onCleanup(() => clearTimeout(timer));
      }
    });
  }
}
