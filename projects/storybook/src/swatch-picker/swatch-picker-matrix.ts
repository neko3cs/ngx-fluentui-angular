import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiColorSwatch, FuiSwatchPicker } from '@neko3cs/ngx-fluentui-angular/swatch-picker';
import { SWATCH_COLORS, SWATCH_SHAPES, SWATCH_SIZES } from './swatch-picker-options';

@Component({
  selector: 'sb-swatch-picker-matrix',
  imports: [FuiSwatchPicker, FuiColorSwatch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './swatch-picker-matrix.html',
})
export class SwatchPickerMatrix {
  protected readonly sizes = SWATCH_SIZES;
  protected readonly shapes = SWATCH_SHAPES;
  protected readonly colors = SWATCH_COLORS;
}
