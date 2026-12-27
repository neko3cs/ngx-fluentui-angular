import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FUI_SWATCH_PICKER_CONTEXT,
  type FuiSwatchPickerContext,
  type FuiSwatchPickerFocusMode,
  type FuiSwatchPickerLayout,
  type FuiSwatchShape,
  type FuiSwatchSize,
  type FuiSwatchSpacing,
} from './swatch-picker-context';

const SWATCH_SELECTOR =
  'button[fuiColorSwatch]:not(:disabled), button[fuiImageSwatch]:not(:disabled), button[fuiEmptySwatch]:not(:disabled)';

/**
 * Fluent 2 SwatchPicker following `@fluentui/react-swatch-picker` v9, implementing the Signal Forms
 * `FormValueControl<string>` contract (usable with `[formField]` or standalone `[(value)]`).
 *
 * Supports `row` (`role="radiogroup"`) and `grid` (`role="grid"` with `<fui-swatch-picker-row>`),
 * `arrow` (roving tabindex) and `tab` focus modes, and shared `size` / `shape` / `spacing`.
 */
@Component({
  selector: 'fui-swatch-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './swatch-picker.css',
  templateUrl: './swatch-picker.html',
  providers: [
    {
      provide: FUI_SWATCH_PICKER_CONTEXT,
      useFactory: (): FuiSwatchPickerContext => {
        const picker = inject(FuiSwatchPicker);
        return {
          isGrid: picker.isGrid,
          focusMode: picker.focusMode,
          selectedValue: picker.value,
          size: picker.size,
          shape: picker.shape,
          spacing: picker.spacing,
          disabled: picker.disabled,
          readonly: picker.readonly,
          activeSwatch: picker.activeSwatch,
          selectValue: (v) => picker.selectValue(v),
          setActiveSwatch: (el) => picker.activeSwatch.set(el),
        };
      },
    },
  ],
  host: {
    class: 'fui-swatch-picker',
    '[class.fui-swatch-picker--disabled]': 'disabled()',
    '[class.fui-swatch-picker--readonly]': 'readonly()',
    '[class.fui-swatch-picker--invalid]': 'resolvedInvalid()',
  },
})
export class FuiSwatchPicker extends FuiFormControlBase implements FormValueControl<string> {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly directionality = inject(Directionality, { optional: true });

  protected override readonly labelable = false;

  /** Selected swatch value (two-way bindable; synced by `[formField]`). */
  readonly value = model<string>('');

  /** Layout mode: `'row'` (`radiogroup`) or `'grid'` (`grid`). Defaults to `'row'`. */
  readonly layout = input<FuiSwatchPickerLayout>('row');

  /** Keyboard focus mode: `'arrow'` (roving tabindex) or `'tab'`. Defaults to `'arrow'`. */
  readonly focusMode = input<FuiSwatchPickerFocusMode>('arrow');

  /** Default size shared with child swatches. Defaults to `'medium'`. */
  readonly size = input<FuiSwatchSize>('medium');

  /** Default shape shared with child swatches. Defaults to `'square'`. */
  readonly shape = input<FuiSwatchShape>('square');

  /** Gap spacing between swatches and rows. Defaults to `'medium'`. */
  readonly spacing = input<FuiSwatchSpacing>('medium');

  /** @internal */
  readonly isGrid = computed(() => this.layout() === 'grid');
  /** @internal */
  readonly activeSwatch = signal<HTMLElement | null>(null);

  constructor() {
    super();
    // Ensure a valid roving tabindex target exists after render when value/children change.
    afterRenderEffect(() => {
      this.value();
      this.layout();
      const swatches = this.enabledSwatches();
      const current = this.activeSwatch();
      if (current && swatches.includes(current)) {
        return;
      }
      const selected =
        swatches.find(
          (el) =>
            el.getAttribute('aria-checked') === 'true' ||
            el.getAttribute('aria-selected') === 'true',
        ) ??
        swatches[0] ??
        null;
      this.activeSwatch.set(selected);
    });
  }

  /** Focuses the active/selected swatch, or the first enabled swatch. */
  override focus(options?: FocusOptions): void {
    const target = this.activeSwatch() ?? this.enabledSwatches()[0];
    target?.focus(options);
  }

  /** @internal */
  selectValue(nextValue: string): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.value.set(nextValue);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.focusMode() !== 'arrow' || this.disabled()) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (!target) {
      return;
    }
    const isRtl = this.directionality?.value === 'rtl';

    let next: HTMLElement | null = null;
    if (this.isGrid()) {
      next = this.resolveGridNavigation(event, target, isRtl);
    } else {
      next = this.resolveRowNavigation(event, target, isRtl);
    }

    if (next) {
      event.preventDefault();
      this.activeSwatch.set(next);
      next.focus();
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const nextTarget = event.relatedTarget as Node | null;
    if (!nextTarget || !this.hostElement.contains(nextTarget)) {
      this.touch.emit();
    }
  }

  private resolveRowNavigation(
    event: KeyboardEvent,
    current: HTMLElement,
    isRtl: boolean,
  ): HTMLElement | null {
    const swatches = this.enabledSwatches();
    const index = swatches.indexOf(current);
    if (index === -1 || swatches.length === 0) {
      return null;
    }
    const len = swatches.length;
    switch (event.key) {
      case 'ArrowRight':
        return swatches[(index + (isRtl ? -1 : 1) + len) % len];
      case 'ArrowLeft':
        return swatches[(index + (isRtl ? 1 : -1) + len) % len];
      case 'ArrowDown':
        return swatches[(index + 1) % len];
      case 'ArrowUp':
        return swatches[(index - 1 + len) % len];
      case 'Home':
        return swatches[0];
      case 'End':
        return swatches[len - 1];
      default:
        return null;
    }
  }

  private resolveGridNavigation(
    event: KeyboardEvent,
    current: HTMLElement,
    isRtl: boolean,
  ): HTMLElement | null {
    const rows = Array.from(this.hostElement.querySelectorAll<HTMLElement>('[role="row"]'))
      .map((row) => Array.from(row.querySelectorAll<HTMLElement>(SWATCH_SELECTOR)))
      .filter((cells) => cells.length > 0);

    if (rows.length === 0) {
      return this.resolveRowNavigation(event, current, isRtl);
    }

    let rowIndex = -1;
    let colIndex = -1;
    for (let r = 0; r < rows.length; r++) {
      const c = rows[r].indexOf(current);
      if (c !== -1) {
        rowIndex = r;
        colIndex = c;
        break;
      }
    }
    if (rowIndex === -1) {
      return null;
    }

    const flat = rows.flat();
    const flatIndex = flat.indexOf(current);
    const total = flat.length;

    switch (event.key) {
      case 'ArrowRight':
        return flat[(flatIndex + (isRtl ? -1 : 1) + total) % total];
      case 'ArrowLeft':
        return flat[(flatIndex + (isRtl ? 1 : -1) + total) % total];
      case 'ArrowDown': {
        const nextRow = rows[(rowIndex + 1) % rows.length];
        return nextRow[Math.min(colIndex, nextRow.length - 1)];
      }
      case 'ArrowUp': {
        const prevRow = rows[(rowIndex - 1 + rows.length) % rows.length];
        return prevRow[Math.min(colIndex, prevRow.length - 1)];
      }
      case 'Home':
        return event.ctrlKey ? flat[0] : rows[rowIndex][0];
      case 'End':
        return event.ctrlKey ? flat[total - 1] : rows[rowIndex][rows[rowIndex].length - 1];
      default:
        return null;
    }
  }

  private enabledSwatches(): HTMLElement[] {
    return Array.from(this.hostElement.querySelectorAll<HTMLElement>(SWATCH_SELECTOR));
  }
}
