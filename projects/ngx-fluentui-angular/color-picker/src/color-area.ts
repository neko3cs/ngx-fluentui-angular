import { Directionality } from '@angular/cdk/bidi';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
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
  roundTwoDecimals,
} from './color-utils';

/**
 * 2D Saturation / Value color selection area following `@fluentui/react-color-picker` v9.
 *
 * Reads and updates the enclosing {@link FuiColorPicker} automatically, or works standalone with
 * `[(color)]`. Supports pointer dragging, arrow-key navigation (including `Shift` for 10% steps),
 * and RTL layouts.
 */
@Component({
  selector: 'fui-color-area',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './color-area.css',
  templateUrl: './color-area.html',
  host: {
    class: 'fui-color-area',
    '[class.fui-color-area--square]': "resolvedShape() === 'square'",
    '[class.fui-color-area--disabled]': 'resolvedDisabled()',
    '[class.fui-color-area--rtl]': 'isRtl()',
    '[style.--fui-color-area-x]': 'saturationPercent() + "%"',
    '[style.--fui-color-area-y]': 'valuePercent() + "%"',
    '[style.--fui-color-area-thumb-color]': 'thumbColor()',
    '[style.--fui-color-area-main-color]': 'mainColor()',
    '(pointerdown)': 'onPointerDown($event)',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class FuiColorArea {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);
  private readonly ids = inject(FuiIdGenerator);
  private readonly ctx = inject(FUI_COLOR_PICKER_CONTEXT, { optional: true });
  private readonly directionality = inject(Directionality, { optional: true });
  private readonly dir = this.directionality
    ? toSignal(this.directionality.change, { initialValue: this.directionality.value })
    : signal<'ltr' | 'rtl'>('ltr');

  private readonly inputX = viewChild.required<ElementRef<HTMLInputElement>>('inputX');
  private readonly inputY = viewChild.required<ElementRef<HTMLInputElement>>('inputY');

  private stopDraggingFn: (() => void) | null = null;

  protected readonly inputXId = this.ids.next('fui-color-area-x');
  protected readonly inputYId = this.ids.next('fui-color-area-y');
  protected readonly activeAxis = signal<'x' | 'y' | null>(null);

  /** Standalone HSV color (ignored when inside `<fui-color-picker>`). */
  readonly color = model<FuiHsvColor>(DEFAULT_HSV_COLOR);

  /** Corner shape. Falls back to enclosing `<fui-color-picker>`, then `'rounded'`. */
  readonly shape = input<FuiColorPickerShape | undefined>(undefined);

  /** Disables pointer and keyboard interaction. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Accessible label for the horizontal (saturation) slider. Defaults to `'Saturation'`. */
  readonly saturationLabel = input<string>('Saturation');

  /** Accessible label for the vertical (brightness/value) slider. Defaults to `'Brightness'`. */
  readonly brightnessLabel = input<string>('Brightness');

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

  protected readonly saturationPercent = computed(() => Math.round(this.currentColor().s * 100));
  protected readonly valuePercent = computed(() => Math.round(this.currentColor().v * 100));
  protected readonly thumbColor = computed(() => hsvToCssString({ ...this.currentColor(), a: 1 }));
  protected readonly mainColor = computed(() => `hsl(${this.currentColor().h}, 100%, 50%)`);

  constructor() {
    this.destroyRef.onDestroy(() => this.stopDragging());
  }

  protected onPointerDown(event: PointerEvent): void {
    if (!this.browser || this.resolvedDisabled() || this.resolvedReadonly()) {
      return;
    }
    event.stopPropagation();
    event.preventDefault();
    this.inputX().nativeElement.focus();
    this.updateFromPointer(event);

    this.stopDragging();
    const onPointerMove = (moveEvent: PointerEvent) => {
      if (moveEvent.buttons === 0) {
        this.stopDragging();
        return;
      }
      this.updateFromPointer(moveEvent);
    };
    const onStop = () => this.stopDragging();

    this.doc.addEventListener('pointermove', onPointerMove);
    this.doc.addEventListener('pointerup', onStop);
    this.doc.addEventListener('pointercancel', onStop);
    this.stopDraggingFn = () => {
      this.doc.removeEventListener('pointermove', onPointerMove);
      this.doc.removeEventListener('pointerup', onStop);
      this.doc.removeEventListener('pointercancel', onStop);
    };
  }

  protected onInputChange(axis: 'x' | 'y', event: Event): void {
    if (this.resolvedDisabled() || this.resolvedReadonly()) {
      return;
    }
    const targetValue = clamp(Number((event.target as HTMLInputElement).value) / 100, 0, 1);
    const current = this.currentColor();
    this.emitColor(axis === 'x' ? { ...current, s: targetValue } : { ...current, v: targetValue });
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.resolvedDisabled() || this.resolvedReadonly()) {
      return;
    }
    const step = event.shiftKey ? 0.1 : 0.01;
    const rtlSign = this.isRtl() ? -1 : 1;
    let deltaX = 0;
    let deltaY = 0;
    let axis: 'x' | 'y' | null = null;

    switch (event.key) {
      case 'ArrowUp':
        axis = 'y';
        deltaY = step;
        break;
      case 'ArrowDown':
        axis = 'y';
        deltaY = -step;
        break;
      case 'ArrowRight':
        axis = 'x';
        deltaX = step * rtlSign;
        break;
      case 'ArrowLeft':
        axis = 'x';
        deltaX = -step * rtlSign;
        break;
      default:
        return;
    }

    event.preventDefault();
    const current = this.currentColor();
    const next: FuiHsvColor = {
      ...current,
      s: clamp(roundTwoDecimals(current.s + deltaX), 0, 1),
      v: clamp(roundTwoDecimals(current.v + deltaY), 0, 1),
    };
    this.activeAxis.set(axis);
    this.emitColor(next);
    (axis === 'x' ? this.inputX() : this.inputY()).nativeElement.focus();
  }

  private updateFromPointer(event: PointerEvent): void {
    const rect = this.hostElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const rawX = this.isRtl()
      ? (rect.right - event.clientX) / rect.width
      : (event.clientX - rect.left) / rect.width;
    const rawY = 1 - (event.clientY - rect.top) / rect.height;
    const current = this.currentColor();
    this.emitColor({
      ...current,
      s: clamp(roundTwoDecimals(rawX), 0, 1),
      v: clamp(roundTwoDecimals(rawY), 0, 1),
    });
  }

  private emitColor(next: FuiHsvColor): void {
    const normalized = normalizeHsvColor(next);
    if (this.ctx) {
      this.ctx.updateColor(normalized);
    } else {
      this.color.set(normalized);
    }
  }

  private stopDragging(): void {
    this.stopDraggingFn?.();
    this.stopDraggingFn = null;
  }
}
