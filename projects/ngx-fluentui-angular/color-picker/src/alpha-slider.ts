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
import { FUI_COLOR_PICKER_CONTEXT, type FuiColorPickerShape } from './color-picker-context';
import {
  DEFAULT_HSV_COLOR,
  type FuiHsvColor,
  clamp,
  hsvToCssString,
  normalizeHsvColor,
} from './color-utils';

/**
 * Fluent 2 AlphaSlider following `@fluentui/react-color-picker` v9.
 *
 * Controls the alpha channel (`0`–`1`), optionally inverted as `transparency` (`0` = opaque, `100` = transparent).
 */
@Component({
  selector: 'fui-alpha-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './color-slider.css',
  templateUrl: './alpha-slider.html',
  host: {
    class: 'fui-color-slider fui-alpha-slider',
    role: 'group',
    '[class.fui-color-slider--vertical]': 'vertical()',
    '[class.fui-color-slider--horizontal]': '!vertical()',
    '[class.fui-color-slider--square]': "resolvedShape() === 'square'",
    '[class.fui-color-slider--disabled]': 'resolvedDisabled()',
    '[class.fui-color-slider--rtl]': 'isRtl()',
    '[style.--fui-color-slider-direction]': 'sliderDirection()',
    '[style.--fui-color-slider-progress]': 'sliderValue() + "%"',
    '[style.--fui-color-slider-thumb-color]': 'thumbColor()',
    '[style.--fui-color-slider-rail-high]': 'railColor()',
    '[attr.aria-label]': 'null',
  },
})
export class FuiAlphaSlider {
  private readonly ids = inject(FuiIdGenerator);
  private readonly ctx = inject(FUI_COLOR_PICKER_CONTEXT, { optional: true });
  private readonly directionality = inject(Directionality, { optional: true });
  private readonly dir = this.directionality
    ? toSignal(this.directionality.change, { initialValue: this.directionality.value })
    : signal<'ltr' | 'rtl'>('ltr');
  private readonly staticAriaLabel = inject(new HostAttributeToken('aria-label'), {
    optional: true,
  });

  protected readonly inputId = this.ids.next('fui-alpha-slider');

  /** Standalone HSV color (ignored when inside `<fui-color-picker>`). */
  readonly color = model<FuiHsvColor>(DEFAULT_HSV_COLOR);

  /** When `true`, slider represents transparency (`0` = opaque, `100` = transparent). Defaults to `false`. */
  readonly transparency = input(false, { transform: booleanAttribute });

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

  protected readonly sliderValue = computed(() => {
    const alphaPercent = Math.round((this.currentColor().a ?? 1) * 100);
    return clamp(this.transparency() ? 100 - alphaPercent : alphaPercent, 0, 100);
  });

  protected readonly sliderDirection = computed(() => {
    const invert = this.transparency();
    if (this.vertical()) {
      return invert ? '180deg' : '0deg';
    }
    const rightToLeft = this.isRtl() ? !invert : invert;
    return rightToLeft ? '-90deg' : '90deg';
  });

  protected readonly thumbColor = computed(() => hsvToCssString(this.currentColor()));
  protected readonly railColor = computed(() => hsvToCssString({ ...this.currentColor(), a: 1 }));
  protected readonly resolvedAriaLabel = computed(
    () =>
      this.ariaLabelInput() ??
      this.staticAriaLabel ??
      (this.transparency() ? 'Transparency' : 'Alpha'),
  );

  protected onInput(event: Event): void {
    if (this.resolvedDisabled() || this.resolvedReadonly()) {
      return;
    }
    this.setSliderValue(Number((event.target as HTMLInputElement).value));
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.resolvedDisabled() || this.resolvedReadonly()) {
      return;
    }
    const step = event.shiftKey ? 10 : 1;
    const rtlSign = !this.vertical() && this.isRtl() ? -1 : 1;
    let next: number | undefined;

    switch (event.key) {
      case 'ArrowRight':
        next = this.sliderValue() + step * rtlSign;
        break;
      case 'ArrowLeft':
        next = this.sliderValue() - step * rtlSign;
        break;
      case 'ArrowUp':
        next = this.sliderValue() + step;
        break;
      case 'ArrowDown':
        next = this.sliderValue() - step;
        break;
      case 'PageUp':
        next = this.sliderValue() + 10;
        break;
      case 'PageDown':
        next = this.sliderValue() - 10;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = 100;
        break;
      default:
        return;
    }

    event.preventDefault();
    this.setSliderValue(clamp(next, 0, 100));
  }

  private setSliderValue(raw: number): void {
    const clamped = clamp(Math.round(raw), 0, 100);
    const alphaPercent = this.transparency() ? 100 - clamped : clamped;
    const normalized = normalizeHsvColor({ ...this.currentColor(), a: alphaPercent / 100 });
    if (this.ctx) {
      this.ctx.updateColor(normalized);
    } else {
      this.color.set(normalized);
    }
  }
}
