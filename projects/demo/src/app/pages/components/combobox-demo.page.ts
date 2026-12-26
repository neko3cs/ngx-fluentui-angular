import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiCombobox } from '@neko3cs/ngx-fluentui-angular/combobox';
import { FuiOption, FuiOptionGroup } from '@neko3cs/ngx-fluentui-angular/dropdown';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe, FormField, FuiButton, FuiCombobox, FuiField, FuiOption, FuiOptionGroup],
  selector: 'app-combobox-demo-page',
  templateUrl: './combobox-demo.page.html',
})
export class ComboboxDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly fruits = ['Apple', 'Apricot', 'Banana', 'Cherry'];
  protected readonly clearable = signal('Apple');
  protected readonly free = signal('');
  protected readonly many = signal<string[]>([]);

  protected readonly model = signal({ fruit: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.fruit, {
      message: () => this.demoLocale.t('This field is required.', 'この項目は必須です。'),
    });
  });
}
