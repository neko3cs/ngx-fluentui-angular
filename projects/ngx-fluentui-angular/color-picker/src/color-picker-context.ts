import { InjectionToken, type Signal } from '@angular/core';
import type { FuiHsvColor } from './color-utils';

/** Border-radius shape shared across ColorPicker sub-components. */
export type FuiColorPickerShape = 'rounded' | 'square';

/** Channel controlled by {@link FuiColorSlider}. */
export type FuiColorChannel = 'hue' | 'saturation' | 'value';

/** @internal */
export interface FuiColorPickerContext {
  readonly color: Signal<FuiHsvColor>;
  readonly shape: Signal<FuiColorPickerShape>;
  readonly disabled: Signal<boolean>;
  readonly readonly: Signal<boolean>;
  updateColor(next: FuiHsvColor): void;
  markTouched(): void;
}

/** @internal */
export const FUI_COLOR_PICKER_CONTEXT = new InjectionToken<FuiColorPickerContext>(
  'FUI_COLOR_PICKER_CONTEXT',
);
