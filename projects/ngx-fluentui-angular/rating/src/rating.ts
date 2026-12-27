import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  contentChild,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FUI_RATING_CONTEXT,
  type FuiRatingColor,
  type FuiRatingContext,
  FuiRatingIconFilled,
  FuiRatingIconOutline,
  type FuiRatingItemLabelFn,
  type FuiRatingSize,
  type FuiRatingStep,
} from './rating-context';
import { FuiRatingItem } from './rating-item';

/**
 * Fluent 2 Rating following `@fluentui/react-rating` v9, implementing the Signal Forms
 * `FormValueControl<number>` contract (usable with `[formField]` or standalone `[(value)]`).
 *
 * Supports whole (`step = 1`) and half (`step = 0.5`) increments, arrow-key navigation in `step`
 * increments, custom filled/outline icon templates, and `<fui-field>` integration.
 */
@Component({
  selector: 'fui-rating',
  imports: [FuiRatingItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './rating.css',
  templateUrl: './rating.html',
  providers: [
    {
      provide: FUI_RATING_CONTEXT,
      useFactory: (): FuiRatingContext => {
        const rating = inject(FuiRating);
        return {
          interactive: true,
          name: rating.resolvedName,
          value: rating.value,
          hoveredValue: rating.hoveredValue,
          step: rating.step,
          size: rating.size,
          color: rating.color,
          compact: rating.compact,
          disabled: rating.disabled,
          readonly: rating.readonly,
          itemLabel: rating.itemLabel,
          iconFilledTemplate: rating.iconFilledTemplate,
          iconOutlineTemplate: rating.iconOutlineTemplate,
          selectValue: (v) => rating.selectValue(v),
          setHoveredValue: (v) => rating.hoveredValue.set(v),
        };
      },
    },
  ],
  host: {
    class: 'fui-rating',
    '[class.fui-rating--disabled]': 'disabled()',
    '[class.fui-rating--readonly]': 'readonly()',
    '[class.fui-rating--invalid]': 'resolvedInvalid()',
  },
})
export class FuiRating extends FuiFormControlBase implements FormValueControl<number> {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly ids = inject(FuiIdGenerator);
  private readonly directionality = inject(Directionality, { optional: true });
  private readonly defaultName = this.ids.next('fui-rating');

  private readonly customIconFilled = contentChild(FuiRatingIconFilled);
  private readonly customIconOutline = contentChild(FuiRatingIconOutline);

  protected override readonly labelable = false;

  /** Current rating value (two-way bindable; synced by `[formField]`). Defaults to `0`. */
  readonly value = model<number>(0);

  /** Maximum number of rating items. Defaults to `5`. */
  readonly max = input<number | undefined, unknown>(undefined, {
    transform: (v) => (v == null || v === '' ? undefined : numberAttribute(v)),
  });

  /** Rating increment (`1` or `0.5`). Defaults to `1`. */
  readonly step = input<FuiRatingStep>(1);

  /** Size of each rating item. Defaults to `'extra-large'` (matching React v9). */
  readonly size = input<FuiRatingSize>('extra-large');

  /** Color variant. Defaults to `'neutral'`. */
  readonly color = input<FuiRatingColor>('neutral');

  /** Produces the accessible `aria-label` for each radio option. */
  readonly itemLabel = input<FuiRatingItemLabelFn>((v) => String(v));

  /** @internal */
  readonly hoveredValue = signal<number | undefined>(undefined);
  /** @internal */
  readonly compact = signal(false);
  /** @internal */
  readonly resolvedName = computed(() => this.name() || this.defaultName);
  /** @internal */
  readonly iconFilledTemplate = computed(() => this.customIconFilled()?.template ?? null);
  /** @internal */
  readonly iconOutlineTemplate = computed(() => this.customIconOutline()?.template ?? null);

  protected readonly resolvedMax = computed(() => Math.max(1, Math.floor(this.max() ?? 5)));
  protected readonly items = computed(() =>
    Array.from({ length: this.resolvedMax() }, (_, i) => i + 1),
  );

  /** Focuses the checked radio input, or the first enabled radio input. */
  override focus(options?: FocusOptions): void {
    const inputs = this.radioInputs();
    const target = inputs.find((el) => el.checked) ?? inputs[0];
    target?.focus(options);
  }

  /** @internal */
  selectValue(nextValue: number): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.value.set(nextValue);
  }

  protected onMouseLeave(): void {
    this.hoveredValue.set(undefined);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    const isRtl = this.directionality?.value === 'rtl';
    const step = this.step();
    const max = this.resolvedMax();
    const current = Math.round((this.value() || 0) * 2) / 2;

    let next: number | undefined;
    switch (event.key) {
      case 'ArrowRight':
        next = isRtl ? current - step : current + step;
        break;
      case 'ArrowLeft':
        next = isRtl ? current + step : current - step;
        break;
      case 'ArrowUp':
        next = current + step;
        break;
      case 'ArrowDown':
        next = current - step;
        break;
      case 'Home':
        next = step;
        break;
      case 'End':
        next = max;
        break;
      default:
        return;
    }

    event.preventDefault();
    const clamped = Math.min(max, Math.max(step, Math.round(next * 2) / 2));
    this.value.set(clamped);

    const target = this.radioInputs().find((el) => parseFloat(el.value) === clamped);
    target?.focus();
  }

  protected onFocusOut(event: FocusEvent): void {
    const nextTarget = event.relatedTarget as Node | null;
    if (!nextTarget || !this.hostElement.contains(nextTarget)) {
      this.touch.emit();
    }
  }

  private radioInputs(): HTMLInputElement[] {
    return Array.from(
      this.hostElement.querySelectorAll<HTMLInputElement>('input[type="radio"]:not(:disabled)'),
    );
  }
}
