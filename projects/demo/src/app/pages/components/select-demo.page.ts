import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiSelect } from '@neko3cs/ngx-fluentui-angular/select';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe, FormField, FuiButton, FuiField, FuiSelect],
  selector: 'app-select-demo-page',
  templateUrl: './select-demo.page.html',
})
export class SelectDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly model = signal({ color: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.color, {
      message: () => this.demoLocale.t('This field is required.', 'この項目は必須です。'),
    });
  });
}
