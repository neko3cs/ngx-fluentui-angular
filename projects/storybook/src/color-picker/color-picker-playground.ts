import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import {
  FuiAlphaSlider,
  FuiColorArea,
  FuiColorPicker,
  type FuiColorPickerShape,
  FuiColorSlider,
  type FuiHsvColor,
} from '@neko3cs/ngx-fluentui-angular/color-picker';

@Component({
  selector: 'sb-color-picker-playground',
  imports: [FuiColorPicker, FuiColorArea, FuiColorSlider, FuiAlphaSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './color-picker-playground.html',
})
export class ColorPickerPlayground {
  readonly shape = input<FuiColorPickerShape>('rounded');
  readonly transparency = input(false);
  protected readonly color = signal<FuiHsvColor>({ h: 207, s: 0.9, v: 0.85, a: 0.8 });
}
