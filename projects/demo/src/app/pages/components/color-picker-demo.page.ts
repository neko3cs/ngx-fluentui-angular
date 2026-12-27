import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import {
  FuiAlphaSlider,
  FuiColorArea,
  FuiColorPicker,
  type FuiColorPickerShape,
  FuiColorSlider,
  type FuiHsvColor,
  hsvToCssString,
  hsvToHex,
} from '@neko3cs/ngx-fluentui-angular/color-picker';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, FuiAlphaSlider, FuiColorArea, FuiColorPicker, FuiColorSlider, FuiField],
  selector: 'app-color-picker-demo-page',
  templateUrl: './color-picker-demo.page.html',
})
export class ColorPickerDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly shape = signal<FuiColorPickerShape>('rounded');
  protected readonly model = signal<{ brand: FuiHsvColor }>({
    brand: { h: 207, s: 0.9, v: 0.85, a: 1 },
  });
  protected readonly f = form(this.model);

  protected readonly cssColor = computed(() => hsvToCssString(this.model().brand));
  protected readonly hexColor = computed(() => hsvToHex(this.model().brand, true));
}
