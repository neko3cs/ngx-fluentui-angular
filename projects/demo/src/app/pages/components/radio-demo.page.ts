import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiRadio, FuiRadioGroup } from '@neko3cs/ngx-fluentui-angular/radio';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe, FormField, FuiButton, FuiField, FuiRadio, FuiRadioGroup],
  selector: 'app-radio-demo-page',
  templateUrl: './radio-demo.page.html',
})
export class RadioDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly sizes = [
    { value: 'Small', labelJa: '小' },
    { value: 'Medium', labelJa: '中' },
    { value: 'Large', labelJa: '大' },
  ];

  protected readonly model = signal({ size: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.size, {
      message: () => this.demoLocale.t('This field is required.', 'この項目は必須です。'),
    });
  });
}
