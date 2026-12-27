import {
  ChangeDetectionStrategy,
  Component,
  HostAttributeToken,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FUI_RATING_CONTEXT,
  type FuiRatingColor,
  type FuiRatingContext,
  FuiRatingIconFilled,
  type FuiRatingSize,
  type FuiRatingStep,
} from './rating-context';
import { FuiRatingItem } from './rating-item';

const optionalNumber = (value: unknown): number | undefined =>
  value == null || value === '' ? undefined : numberAttribute(value);

/**
 * Fluent 2 RatingDisplay following `@fluentui/react-rating` v9.
 *
 * Read-only display of a rating value with optional review `count` and `compact` single-star mode.
 */
@Component({
  selector: 'fui-rating-display',
  imports: [FuiRatingItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './rating-display.css',
  templateUrl: './rating-display.html',
  providers: [
    {
      provide: FUI_RATING_CONTEXT,
      useFactory: (): FuiRatingContext => {
        const display = inject(FuiRatingDisplay);
        return {
          interactive: false,
          name: signal(''),
          value: display.resolvedValue,
          hoveredValue: signal(undefined),
          step: signal<FuiRatingStep>(1),
          size: display.size,
          color: display.color,
          compact: display.compact,
          disabled: signal(false),
          readonly: signal(true),
          itemLabel: signal((v: number) => String(v)),
          iconFilledTemplate: display.iconFilledTemplate,
          iconOutlineTemplate: signal(null),
          selectValue: () => undefined,
          setHoveredValue: () => undefined,
        };
      },
    },
  ],
  host: {
    class: 'fui-rating-display',
    role: 'img',
    '[attr.aria-label]': 'resolvedAriaLabel()',
    '[attr.aria-labelledby]': 'resolvedAriaLabelledBy()',
  },
})
export class FuiRatingDisplay {
  private readonly ids = inject(FuiIdGenerator);
  private readonly baseId = this.ids.next('fui-rating-display');
  private readonly staticAriaLabel = inject(new HostAttributeToken('aria-label'), {
    optional: true,
  });
  private readonly staticAriaLabelledBy = inject(new HostAttributeToken('aria-labelledby'), {
    optional: true,
  });

  private readonly customIconFilled = contentChild(FuiRatingIconFilled);

  protected readonly valueTextId = `${this.baseId}__value`;
  protected readonly countTextId = `${this.baseId}__count`;

  /** Displayed rating value (rounded to the nearest 0.5 for star fill). */
  readonly value = input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  /** Optional total number of ratings shown alongside the value. */
  readonly count = input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  /** Maximum number of stars. Defaults to `5`. */
  readonly max = input<number, unknown>(5, {
    transform: (v) => Math.max(1, Math.floor(numberAttribute(v, 5))),
  });

  /** Renders a single filled star instead of `max` stars. Defaults to `false`. */
  readonly compact = input(false, { transform: booleanAttribute });

  /** Size of the stars and labels. Defaults to `'medium'` (matching React v9). */
  readonly size = input<FuiRatingSize>('medium');

  /** Color variant. Defaults to `'neutral'`. */
  readonly color = input<FuiRatingColor>('neutral');

  readonly ariaLabelInput = input<string | null | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledByInput = input<string | null | undefined>(undefined, {
    alias: 'aria-labelledby',
  });

  /** @internal */
  readonly resolvedValue = computed(() => this.value() ?? 0);
  /** @internal */
  readonly iconFilledTemplate = computed(() => this.customIconFilled()?.template ?? null);

  protected readonly items = computed(() =>
    this.compact() ? [1] : Array.from({ length: this.max() }, (_, i) => i + 1),
  );
  protected readonly formattedCount = computed(() => {
    const count = this.count();
    return count !== undefined ? count.toLocaleString() : null;
  });
  protected readonly resolvedAriaLabel = computed(
    () => this.ariaLabelInput() ?? this.staticAriaLabel ?? null,
  );
  protected readonly resolvedAriaLabelledBy = computed<string | null>(() => {
    const explicit = this.ariaLabelledByInput() ?? this.staticAriaLabelledBy;
    if (explicit) {
      return explicit;
    }
    if (this.resolvedAriaLabel()) {
      return null;
    }
    const ids: string[] = [];
    if (this.value() !== undefined) {
      ids.push(this.valueTextId);
    }
    if (this.count() !== undefined) {
      ids.push(this.countTextId);
    }
    return ids.length > 0 ? ids.join(' ') : null;
  });
}
