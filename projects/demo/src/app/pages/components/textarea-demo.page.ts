import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiTextarea } from '@neko3cs/ngx-fluentui-angular/textarea';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe, FormField, FuiButton, FuiField, FuiTextarea],
  selector: 'app-textarea-demo-page',
  templateUrl: './textarea-demo.page.html',
})
export class TextareaDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly model = signal({ notes: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.notes, { message: 'This field is required.' });
  });
}
