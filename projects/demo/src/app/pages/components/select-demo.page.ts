import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiSelect } from '@neko3cs/ngx-fluentui-angular/select';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe, FormField, FuiButton, FuiField, FuiSelect],
  selector: 'app-select-demo-page',
  templateUrl: './select-demo.page.html',
})
export class SelectDemoPage {
  protected readonly model = signal({ color: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.color, { message: 'This field is required.' });
  });
}
