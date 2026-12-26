import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiSwitch } from '@neko3cs/ngx-fluentui-angular/switch';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe, FormField, FuiButton, FuiField, FuiSwitch],
  selector: 'app-switch-demo-page',
  templateUrl: './switch-demo.page.html',
})
export class SwitchDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly model = signal({ accepted: false });
  protected readonly f = form(this.model, (path) => {
    required(path.accepted, {
      message: () => this.demoLocale.t('This field is required.', 'この項目は必須です。'),
    });
  });
}
