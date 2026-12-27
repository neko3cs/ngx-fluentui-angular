import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  computed,
  effect,
  DOCUMENT,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';

/** Visual appearance for {@link FuiSpinButton}, matching `@fluentui/react-components` v9. */
export type FuiSpinButtonAppearance = 'outline' | 'underline' | 'filled-darker' | 'filled-lighter';

/** Size variant for {@link FuiSpinButton}. */
export type FuiSpinButtonSize = 'small' | 'medium';

// Repeat rate while a stepper is held down: accelerates from 300ms to 80ms within a second (v9).
const SPIN_DELAY_MS = 300;
const MIN_SPIN_DELAY_MS = 80;
const SPIN_ACCELERATION_MS = 1000;

const optionalNumber = (value: unknown): number | undefined =>
  value == null || value === '' ? undefined : numberAttribute(value);

/** Number of decimal places in `value`, so that e.g. 0.1 + 0.2 is displayed as 0.3. */
function decimalPlaces(value: number): number {
  const [mantissa, exponent] = String(value).split('e');
  return Math.max(0, (mantissa.split('.')[1]?.length ?? 0) - Number(exponent ?? 0));
}

/**
 * Fluent 2 SpinButton following `@fluentui/react-components` v9, implementing the Signal Forms
 * `FormValueControl<number | null>` contract (usable with `[formField]` or `[(value)]`).
 *
 * Typed text is committed on Enter or blur: it is clamped to `min` / `max`, an empty text becomes
 * `null`, and text that is not a number restores the previous value.
 */
@Component({
  selector: 'fui-spin-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './spinbutton.css',
  templateUrl: './spinbutton.html',
  host: {
    class: 'fui-spin-button',
    '[class.fui-spin-button--underline]': "appearance() === 'underline'",
    '[class.fui-spin-button--filled-darker]': "appearance() === 'filled-darker'",
    '[class.fui-spin-button--filled-lighter]': "appearance() === 'filled-lighter'",
    '[class.fui-spin-button--small]': "resolvedSize() === 'small'",
    '[class.fui-spin-button--disabled]': 'disabled()',
    '[class.fui-spin-button--invalid]': 'resolvedInvalid()',
  },
})
export class FuiSpinButton extends FuiFormControlBase implements FormValueControl<number | null> {
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>('nativeInput');
  private spinTimer: ReturnType<typeof setTimeout> | undefined;

  /** Current value, or `null` when empty (two-way bindable; synced by `[formField]`). */
  readonly value = model<number | null>(null);

  readonly min = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  readonly max = input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  /** Amount changed by the buttons and ArrowUp / ArrowDown. Defaults to `1`. */
  readonly step = input(1, { transform: (value: unknown) => optionalNumber(value) ?? 1 });

  /** Amount changed by PageUp / PageDown. Defaults to `1`. */
  readonly stepPage = input(1, { transform: (value: unknown) => optionalNumber(value) ?? 1 });

  /** Decimal places the value is rounded to. Defaults to the precision of `step`. */
  readonly precision = input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  /** Formats the displayed value, e.g. to add a unit. Typed text is parsed with `parseFloat`. */
  readonly displayWith = input<(value: number) => string>(String);

  /** Visual appearance. Defaults to `'outline'`. */
  readonly appearance = input<FuiSpinButtonAppearance>('outline');

  /** Size. Falls back to `'small'` when the enclosing `<fui-field>` is `'small'`, else `'medium'`. */
  readonly size = input<FuiSpinButtonSize | undefined>(undefined);

  readonly placeholder = input('');

  protected readonly resolvedSize = computed<FuiSpinButtonSize>(
    () => this.size() ?? (this.fieldContext?.size() === 'small' ? 'small' : 'medium'),
  );
  protected readonly formattedValue = computed(() => {
    const value = this.value();
    return value == null ? '' : this.displayWith()(value);
  });
  /** Text in the input: the formatted value, or what the user is typing. */
  protected readonly text = linkedSignal(() => this.formattedValue());
  protected readonly atMin = computed(() => {
    const [value, min] = [this.value(), this.min()];
    return value !== null && min !== undefined && value <= min;
  });
  protected readonly atMax = computed(() => {
    const [value, max] = [this.value(), this.max()];
    return value !== null && max !== undefined && value >= max;
  });

  readonly incrementLabel = input('Increment value');
  readonly decrementLabel = input('Decrement value');
  private readonly document = inject(DOCUMENT);
  private readonly release = () => this.stopSpin();
  constructor() {
    super();
    effect(() => {
      if (this.disabled() || this.readonly()) this.stopSpin();
    });
    inject(DestroyRef).onDestroy(() => this.stopSpin());
  }

  /** Focuses the inner native `<input>`. */
  override focus(options?: FocusOptions): void {
    this.nativeInput().nativeElement.focus(options);
  }

  /** Discards the typed text. Called by Signal Forms when the form is reset. */
  reset(): void {
    this.text.set(this.formattedValue());
    // The discarded text may never have been rendered, in which case the binding sees no change.
    this.nativeInput().nativeElement.value = this.text();
  }

  protected onInput(event: Event): void {
    this.text.set((event.target as HTMLInputElement).value);
  }

  protected onBlur(): void {
    this.commitText();
    this.touch.emit();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    switch (event.key) {
      case 'ArrowUp':
        this.stepBy(this.step());
        break;
      case 'ArrowDown':
        this.stepBy(-this.step());
        break;
      case 'PageUp':
        this.stepBy(this.stepPage());
        break;
      case 'PageDown':
        this.stepBy(-this.stepPage());
        break;
      case 'Home': {
        const min = this.min();
        if (event.shiftKey || min === undefined) {
          return;
        }
        this.setValue(min);
        break;
      }
      case 'End': {
        const max = this.max();
        if (event.shiftKey || max === undefined) {
          return;
        }
        this.setValue(max);
        break;
      }
      case 'Escape':
        if (this.text() === this.formattedValue()) return;
        this.reset();
        break;
      case 'Enter':
        // Not prevented, so that Enter still submits the form (with the committed value).
        this.commitText();
        return;
      default:
        return;
    }
    event.preventDefault();
  }

  protected startSpin(event: MouseEvent, direction: 1 | -1): void {
    if (event.button !== 0) {
      return;
    }
    this.stopSpin();
    this.document.addEventListener('mouseup', this.release, true);
    const startedAt = Date.now();
    const spin = (): void => {
      this.stepBy(direction * this.step());
      if (this.disabled() || this.readonly() || (direction > 0 ? this.atMax() : this.atMin())) {
        this.stopSpin();
        return;
      }
      const progress = Math.min(1, (Date.now() - startedAt) / SPIN_ACCELERATION_MS);
      const delay = SPIN_DELAY_MS + (MIN_SPIN_DELAY_MS - SPIN_DELAY_MS) * progress;
      this.spinTimer = setTimeout(spin, delay);
    };
    spin();
  }

  protected stopSpin(): void {
    clearTimeout(this.spinTimer);
    this.document.removeEventListener('mouseup', this.release, true);
  }

  /** Handles clicks that no mouse press preceded (assistive technologies). */
  protected onStepperClick(event: MouseEvent, direction: 1 | -1): void {
    if (event.detail === 0) {
      this.stepBy(direction * this.step());
    }
  }

  private stepBy(delta: number): void {
    this.commitText();
    this.setValue((this.value() ?? 0) + delta);
  }

  private commitText(): void {
    const text = this.text().trim();
    if (text === this.formattedValue().trim()) {
      return;
    }
    const parsed = parseFloat(text);
    if (text === '') {
      if (!this.disabled() && !this.readonly()) {
        this.value.set(null);
      }
    } else if (!Number.isNaN(parsed)) {
      this.setValue(parsed, this.precision() ?? decimalPlaces(this.step()));
    }
    this.reset();
  }

  private setValue(value: number, places = this.precision() ?? this.stepPrecision()): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    const rounded = Number(value.toFixed(Math.min(100, places)));
    const min = this.min() ?? -Infinity;
    const max = this.max() ?? Infinity;
    this.value.set(Math.max(min, Math.min(max, rounded)));
  }

  /** Keeps the decimals of the current value when stepping, e.g. 1.25 + 1 = 2.25. */
  private stepPrecision(): number {
    return Math.max(
      decimalPlaces(this.step()),
      decimalPlaces(this.stepPage()),
      decimalPlaces(this.value() ?? 0),
      decimalPlaces(this.min() ?? 0),
      decimalPlaces(this.max() ?? 0),
    );
  }
}
