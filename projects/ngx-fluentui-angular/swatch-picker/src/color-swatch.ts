import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import {
  FUI_SWATCH_PICKER_CONTEXT,
  type FuiSwatchShape,
  type FuiSwatchSize,
} from './swatch-picker-context';

/**
 * Color swatch button following `@fluentui/react-swatch-picker` v9.
 * Apply to a native `<button>`: `<button fuiColorSwatch color="#0078d4" value="blue" aria-label="Blue"></button>`.
 */
@Component({
  selector: 'button[fuiColorSwatch]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './swatch-picker.css',
  templateUrl: './color-swatch.html',
  host: {
    class: 'fui-swatch fui-color-swatch',
    '[attr.type]': 'type()',
    '[attr.role]': "isGrid() ? 'gridcell' : 'radio'",
    '[attr.aria-selected]': "isGrid() ? (selected() ? 'true' : 'false') : null",
    '[attr.aria-checked]': "!isGrid() ? (selected() ? 'true' : 'false') : null",
    '[attr.tabindex]': 'tabIndex()',
    '[disabled]': 'resolvedDisabled()',
    '[class.fui-swatch--selected]': 'selected()',
    '[class.fui-swatch--extra-small]': "resolvedSize() === 'extra-small'",
    '[class.fui-swatch--small]': "resolvedSize() === 'small'",
    '[class.fui-swatch--medium]': "resolvedSize() === 'medium'",
    '[class.fui-swatch--large]': "resolvedSize() === 'large'",
    '[class.fui-swatch--rounded]': "resolvedShape() === 'rounded'",
    '[class.fui-swatch--circular]': "resolvedShape() === 'circular'",
    '[style.--fui-swatch-color]': 'color()',
    '[style.--fui-swatch-border-color]': 'borderColor() ?? null',
    '(click)': 'onClick()',
    '(focus)': 'onFocus()',
  },
})
export class FuiColorSwatch {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly ctx = inject(FUI_SWATCH_PICKER_CONTEXT, { optional: true });

  /** CSS color string displayed by this swatch. */
  readonly color = input.required<string>();

  /** Unique value emitted when this swatch is selected. */
  readonly value = input.required<string>();

  /** Optional custom border color (useful for light swatches like white). */
  readonly borderColor = input<string | undefined>(undefined);

  /** Button type attribute. Defaults to `'button'`. */
  readonly type = input<string>('button');

  /** Overrides enclosing {@link FuiSwatchPicker} size. */
  readonly size = input<FuiSwatchSize | undefined>(undefined);

  /** Overrides enclosing {@link FuiSwatchPicker} shape. */
  readonly shape = input<FuiSwatchShape | undefined>(undefined);

  /** Disables this swatch. */
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly isGrid = computed(() => this.ctx?.isGrid() ?? false);
  protected readonly selected = computed(() => this.ctx?.selectedValue() === this.value());
  protected readonly resolvedSize = computed<FuiSwatchSize>(
    () => this.size() ?? this.ctx?.size() ?? 'medium',
  );
  protected readonly resolvedShape = computed<FuiSwatchShape>(
    () => this.shape() ?? this.ctx?.shape() ?? 'square',
  );
  protected readonly resolvedDisabled = computed(
    () => this.disabled() || (this.ctx?.disabled() ?? false),
  );
  protected readonly tabIndex = computed(() => {
    if (this.resolvedDisabled()) {
      return null;
    }
    if (!this.ctx || this.ctx.focusMode() === 'tab') {
      return 0;
    }
    return this.ctx.activeSwatch() === this.element ? 0 : -1;
  });

  protected onClick(): void {
    if (this.resolvedDisabled()) {
      return;
    }
    this.ctx?.setActiveSwatch(this.element);
    this.ctx?.selectValue(this.value());
  }

  protected onFocus(): void {
    this.ctx?.setActiveSwatch(this.element);
  }
}
