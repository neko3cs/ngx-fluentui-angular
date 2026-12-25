import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiRadio, FuiRadioGroup } from '@neko3cs/ngx-fluentui-angular/radio';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe, FormField, FuiButton, FuiField, FuiRadio, FuiRadioGroup],
  selector: 'app-radio-demo-page',
  templateUrl: './radio-demo.page.html',
})
export class RadioDemoPage {
  protected readonly sizes = ['Small', 'Medium', 'Large'];

  protected readonly model = signal({ size: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.size, { message: 'This field is required.' });
  });
}
