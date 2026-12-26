import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, max, validate } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiSlider } from '@neko3cs/ngx-fluentui-angular/slider';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe, FormField, FuiButton, FuiField, FuiSlider],
  selector: 'app-slider-demo-page',
  templateUrl: './slider-demo.page.html',
})
export class SliderDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly value = signal(30);

  protected readonly model = signal({ level: 1 });
  protected readonly f = form(this.model, (path) => {
    max(path.level, 10);
    validate(path.level, ({ value }) =>
      value() < 3
        ? {
            kind: 'tooLow',
            message: this.demoLocale.t('Choose 3 or more.', '3 以上を選択してください。'),
          }
        : undefined,
    );
  });
}
