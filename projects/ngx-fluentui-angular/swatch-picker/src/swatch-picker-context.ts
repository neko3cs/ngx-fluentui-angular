import { InjectionToken, type Signal } from '@angular/core';

/** Layout mode for {@link FuiSwatchPicker}, matching `@fluentui/react-swatch-picker` v9. */
export type FuiSwatchPickerLayout = 'row' | 'grid';

/** Keyboard focus mode for {@link FuiSwatchPicker}. */
export type FuiSwatchPickerFocusMode = 'arrow' | 'tab';

/** Size variant for swatches. */
export type FuiSwatchSize = 'extra-small' | 'small' | 'medium' | 'large';

/** Corner shape for swatches. */
export type FuiSwatchShape = 'square' | 'rounded' | 'circular';

/** Gap spacing between swatches and rows. */
export type FuiSwatchSpacing = 'small' | 'medium';

/** @internal */
export interface FuiSwatchPickerContext {
  readonly isGrid: Signal<boolean>;
  readonly focusMode: Signal<FuiSwatchPickerFocusMode>;
  readonly selectedValue: Signal<string>;
  readonly size: Signal<FuiSwatchSize>;
  readonly shape: Signal<FuiSwatchShape>;
  readonly spacing: Signal<FuiSwatchSpacing>;
  readonly disabled: Signal<boolean>;
  readonly readonly: Signal<boolean>;
  readonly activeSwatch: Signal<HTMLElement | null>;
  selectValue(value: string): void;
  setActiveSwatch(el: HTMLElement): void;
}

/** @internal */
export const FUI_SWATCH_PICKER_CONTEXT = new InjectionToken<FuiSwatchPickerContext>(
  'FUI_SWATCH_PICKER_CONTEXT',
);
