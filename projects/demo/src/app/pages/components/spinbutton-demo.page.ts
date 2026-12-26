import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, min, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiSpinButton } from '@neko3cs/ngx-fluentui-angular/spinbutton';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe, FormField, FuiButton, FuiField, FuiSpinButton],
  selector: 'app-spinbutton-demo-page',
  templateUrl: './spinbutton-demo.page.html',
})
export class SpinbuttonDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly points = (value: number): string => `${value} pt`;

  protected readonly model = signal<{ quantity: number | null }>({ quantity: null });
  protected readonly f = form(this.model, (path) => {
    required(path.quantity, {
      message: () => this.demoLocale.t('This field is required.', 'この項目は必須です。'),
    });
    min(path.quantity, 1);
  });
}
