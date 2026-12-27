import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  FuiAlphaSlider,
  FuiColorArea,
  FuiColorPicker,
  FuiColorSlider,
  type FuiHsvColor,
} from '@neko3cs/ngx-fluentui-angular/color-picker';
import { COLOR_PICKER_SHAPES } from './color-picker-options';

@Component({
  selector: 'sb-color-picker-matrix',
  imports: [FuiColorPicker, FuiColorArea, FuiColorSlider, FuiAlphaSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './color-picker-matrix.html',
})
export class ColorPickerMatrix {
  protected readonly shapes = COLOR_PICKER_SHAPES;
  protected readonly initial: FuiHsvColor = { h: 207, s: 0.85, v: 0.9, a: 0.75 };
}
