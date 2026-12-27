import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import {
  FuiColorSwatch,
  FuiSwatchPicker,
  type FuiSwatchShape,
  type FuiSwatchSize,
  type FuiSwatchSpacing,
} from '@neko3cs/ngx-fluentui-angular/swatch-picker';
import { SWATCH_COLORS } from './swatch-picker-options';

@Component({
  selector: 'sb-swatch-picker-playground',
  imports: [FuiSwatchPicker, FuiColorSwatch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './swatch-picker-playground.html',
})
export class SwatchPickerPlayground {
  readonly size = input<FuiSwatchSize>('medium');
  readonly shape = input<FuiSwatchShape>('square');
  readonly spacing = input<FuiSwatchSpacing>('medium');
  protected readonly selected = signal('blue');
  protected readonly colors = SWATCH_COLORS;
}
