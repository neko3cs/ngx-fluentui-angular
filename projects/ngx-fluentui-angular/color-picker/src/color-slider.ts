import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  HostAttributeToken,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FUI_COLOR_PICKER_CONTEXT,
  type FuiColorChannel,
  type FuiColorPickerShape,
} from './color-picker-context';
import {
  DEFAULT_HSV_COLOR,
  type FuiHsvColor,
  clamp,
  hsvToCssString,
  normalizeHsvColor,
} from './color-utils';

/**
 * Fluent 2 ColorSlider following `@fluentui/react-color-picker` v9.
 *
 * Adjusts `hue` (0–360), `saturation` (0–100), or `value` (0–100) horizontally or vertically.
 */
@Component({
  selector: 'fui-color-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './color-slider.css',
  templateUrl: './color-slider.html',
  host: {
    class: 'fui-color-slider',
    role: 'group',
    '[class.fui-color-slider--vertical]': 'vertical()',
    '[class.fui-color-slider--horizontal]': '!vertical()',
    '[class.fui-color-slider--square]': "resolvedShape() === 'square'",
    '[class.fui-color-slider--disabled]': 'resolvedDisabled()',
    '[class.fui-color-slider--rtl]': 'isRtl()',
    '[style.--fui-color-slider-direction]': 'sliderDirection()',
    '[style.--fui-color-slider-progress]': 'valuePercent() + "%"',
    '[style.--fui-color-slider-thumb-color]': 'thumbColor()',
    '[style.--fui-color-slider-rail-high]': 'railColorHigh()',
    '[style.--fui-color-slider-rail-low]': 'railColorLow()',
    '[attr.aria-label]': 'null',
  },
})
export class FuiColorSlider {
  private readonly ids = inject(FuiIdGenerator);
  private readonly ctx = inject(FUI_COLOR_PICKER_CONTEXT, { optional: true });
  private readonly directionality = inject(Directionality, { optional: true });
  private readonly dir = this.directionality
    ? toSignal(this.directionality.change, { initialValue: this.directionality.value })
    : signal<'ltr' | 'rtl'>('ltr');
  private readonly staticAriaLabel = inject(new HostAttributeToken('aria-label'), {
    optional: true,
  });

  protected readonly inputId = this.ids.next('fui-color-slider');

  /** Standalone HSV color (ignored when inside `<fui-color-picker>`). */
  readonly color = model<FuiHsvColor>(DEFAULT_HSV_COLOR);

  /** Color channel controlled by this slider. Defaults to `'hue'`. */
  readonly channel = input<FuiColorChannel>('hue');

  /** Renders the slider vertically. Defaults to `false`. */
  readonly vertical = input(false, { transform: booleanAttribute });

  /** Corner shape. Falls back to enclosing `<fui-color-picker>`, then `'rounded'`. */
  readonly shape = input<FuiColorPickerShape | undefined>(undefined);

  /** Disables interaction. */
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly ariaLabelInput = input<string | null | undefined>(undefined, { alias: 'aria-label' });

  protected readonly isRtl = computed(() => this.dir() === 'rtl');
  protected readonly resolvedShape = computed<FuiColorPickerShape>(
    () => this.shape() ?? this.ctx?.shape() ?? 'rounded',
  );
  protected readonly resolvedDisabled = computed(
    () => this.disabled() || (this.ctx?.disabled() ?? false),
  );
  protected readonly resolvedReadonly = computed(() => this.ctx?.readonly() ?? false);
  protected readonly currentColor = computed<FuiHsvColor>(() =>
    this.ctx ? this.ctx.color() : normalizeHsvColor(this.color()),
  );

  protected readonly max = computed(() => (this.channel() === 'hue' ? 360 : 100));
  protected readonly numericValue = computed(() => {
    const c = this.currentColor();
    switch (this.channel()) {
      case 'hue':
        return clamp(Math.round(c.h), 0, 360);
      case 'saturation':
        return clamp(Math.round(c.s * 100), 0, 100);
      case 'value':
        return clamp(Math.round(c.v * 100), 0, 100);
    }
  });
  protected readonly valuePercent = computed(() => (this.numericValue() / this.max()) * 100);
  protected readonly sliderDirection = computed(() => {
    if (this.vertical()) {
      return '0deg';
    }
    return this.isRtl() ? '-90deg' : '90deg';
  });
  protected readonly thumbColor = computed(() =>
    this.channel() === 'hue'
      ? `hsl(${this.numericValue()}, 100%, 50%)`
      : hsvToCssString({ ...this.currentColor(), a: 1 }),
  );
  protected readonly railColorHigh = computed(() => {
    const c = this.currentColor();
    if (this.channel() === 'saturation') {
      return hsvToCssString({ ...c, s: 1, a: 1 });
    }
    if (this.channel() === 'value') {
      return hsvToCssString({ ...c, v: 1, a: 1 });
    }
    return hsvToCssString({ ...c, a: 1 });
  });
  protected readonly railColorLow = computed(() => {
    const c = this.currentColor();
    if (this.channel() === 'saturation') {
      return hsvToCssString({ ...c, s: 0, a: 1 });
    }
    if (this.channel() === 'value') {
      return hsvToCssString({ ...c, v: 0, a: 1 });
    }
    return 'transparent';
  });
  protected readonly resolvedAriaLabel = computed(() => {
    const explicit = this.ariaLabelInput() ?? this.staticAriaLabel;
    if (explicit) {
      return explicit;
    }
    switch (this.channel()) {
      case 'hue':
        return 'Hue';
      case 'saturation':
        return 'Saturation';
      case 'value':
        return 'Brightness';
    }
  });

  protected onInput(event: Event): void {
    if (this.resolvedDisabled() || this.resolvedReadonly()) {
      return;
    }
    this.setChannelValue(Number((event.target as HTMLInputElement).value));
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.resolvedDisabled() || this.resolvedReadonly()) {
      return;
    }
    const max = this.max();
    const step = event.shiftKey ? 10 : 1;
    const rtlSign = !this.vertical() && this.isRtl() ? -1 : 1;
    let next: number | undefined;

    switch (event.key) {
      case 'ArrowRight':
        next = this.numericValue() + step * rtlSign;
        break;
      case 'ArrowLeft':
        next = this.numericValue() - step * rtlSign;
        break;
      case 'ArrowUp':
        next = this.numericValue() + step;
        break;
      case 'ArrowDown':
        next = this.numericValue() - step;
        break;
      case 'PageUp':
        next = this.numericValue() + 10;
        break;
      case 'PageDown':
        next = this.numericValue() - 10;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = max;
        break;
      default:
        return;
    }

    event.preventDefault();
    this.setChannelValue(clamp(next, 0, max));
  }

  private setChannelValue(raw: number): void {
    const clamped = clamp(Math.round(raw), 0, this.max());
    const c = this.currentColor();
    let next: FuiHsvColor;
    switch (this.channel()) {
      case 'hue':
        next = { ...c, h: clamped };
        break;
      case 'saturation':
        next = { ...c, s: clamped / 100 };
        break;
      case 'value':
        next = { ...c, v: clamped / 100 };
        break;
    }
    const normalized = normalizeHsvColor(next);
    if (this.ctx) {
      this.ctx.updateColor(normalized);
    } else {
      this.color.set(normalized);
    }
  }
}
