import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, email, form, minLength, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FuiInput,
  FuiInputContentAfter,
  FuiInputContentBefore,
} from '@neko3cs/ngx-fluentui-angular/input';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    FormField,
    FuiButton,
    FuiField,
    FuiInput,
    FuiInputContentBefore,
    FuiInputContentAfter,
  ],
  selector: 'app-input-demo-page',
  templateUrl: './input-demo.page.html',
})
export class InputDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly submitted = signal(0);
  protected readonly model = signal({ name: '', email: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.name, { message: 'Name is required.' });
    minLength(path.name, 2, { message: 'Name must be at least 2 characters.' });
    required(path.email, { message: 'Email is required.' });
    email(path.email, { message: 'Enter a valid email address.' });
  });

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
