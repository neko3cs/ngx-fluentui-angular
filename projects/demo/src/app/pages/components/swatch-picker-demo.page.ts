import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FuiColorSwatch,
  FuiEmptySwatch,
  FuiSwatchPicker,
  FuiSwatchPickerRow,
} from '@neko3cs/ngx-fluentui-angular/swatch-picker';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    FormField,
    FuiButton,
    FuiField,
    FuiSwatchPicker,
    FuiSwatchPickerRow,
    FuiColorSwatch,
    FuiEmptySwatch,
  ],
  selector: 'app-swatch-picker-demo-page',
  templateUrl: './swatch-picker-demo.page.html',
})
export class SwatchPickerDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly selectedRow = signal('blue');
  protected readonly selectedGrid = signal('#0078d4');
  protected readonly submitted = signal(0);
  protected readonly model = signal({ themeColor: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.themeColor, {
      message: () =>
        this.demoLocale.t('Please choose a theme color.', 'テーマカラーを選択してください。'),
    });
  });

  protected readonly palette = [
    { value: 'red', color: '#c50f1f', labelEn: 'Red', labelJa: '赤' },
    { value: 'orange', color: '#da3b01', labelEn: 'Orange', labelJa: 'オレンジ' },
    { value: 'gold', color: '#ffb900', labelEn: 'Gold', labelJa: 'ゴールド' },
    { value: 'green', color: '#107c10', labelEn: 'Green', labelJa: '緑' },
    { value: 'blue', color: '#0078d4', labelEn: 'Blue', labelJa: '青' },
    { value: 'purple', color: '#8764b8', labelEn: 'Purple', labelJa: '紫' },
  ];

  protected showError(state: { touched(): boolean; invalid(): boolean }): boolean {
    return state.touched() && state.invalid();
  }

  protected submit(): void {
    if (this.f().valid()) {
      this.submitted.update((n) => n + 1);
    } else {
      this.f().markAsTouched();
    }
  }
}
