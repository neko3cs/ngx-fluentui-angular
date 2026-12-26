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
    required(path.name, {
      message: () => this.demoLocale.t('Name is required.', '名前は必須です。'),
    });
    minLength(path.name, 2, {
      message: () =>
        this.demoLocale.t(
          'Name must be at least 2 characters.',
          '名前は 2 文字以上で入力してください。',
        ),
    });
    required(path.email, {
      message: () => this.demoLocale.t('Email is required.', 'メールアドレスは必須です。'),
    });
    email(path.email, {
      message: () =>
        this.demoLocale.t(
          'Enter a valid email address.',
          '有効なメールアドレスを入力してください。',
        ),
    });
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
