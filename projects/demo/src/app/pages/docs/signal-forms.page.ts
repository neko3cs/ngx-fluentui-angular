import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiCheckbox } from '@neko3cs/ngx-fluentui-angular/checkbox';
import { FuiDropdown, FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';
import { DemoLocaleService } from '../../demo-locale.service';
import { CodeBlock } from '../../shared/code-block';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlock,
    FormField,
    FuiButton,
    FuiCheckbox,
    FuiDropdown,
    FuiField,
    FuiInput,
    FuiOption,
    JsonPipe,
  ],
  selector: 'app-signal-forms-page',
  templateUrl: './signal-forms.page.html',
})
export class SignalFormsPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly model = signal({ email: '', pet: '', accepted: false });
  protected readonly submitted = signal(false);

  protected readonly signupForm = form(this.model, (path) => {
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
    required(path.pet, {
      message: () => this.demoLocale.t('Please select a pet.', 'ペットを選択してください。'),
    });
    required(path.accepted, {
      message: () =>
        this.demoLocale.t('You must accept the terms.', '利用規約への同意が必要です。'),
    });
  });

  protected readonly controls = [
    { component: 'FuiInput', entry: '/input', iface: 'FormValueControl<string>' },
    { component: 'FuiTextarea', entry: '/textarea', iface: 'FormValueControl<string>' },
    { component: 'FuiSelect', entry: '/select', iface: 'FormValueControl<string>' },
    {
      component: 'FuiDropdown',
      entry: '/dropdown',
      iface: 'FormValueControl<string> (readonly string[] with multiselect)',
    },
    {
      component: 'FuiCombobox',
      entry: '/combobox',
      iface: 'FormValueControl<string> (readonly string[] with multiselect)',
    },
    {
      component: 'FuiListbox',
      entry: '/dropdown',
      iface: 'FormValueControl<string> (readonly string[] with multiselect)',
    },
    { component: 'FuiRadioGroup', entry: '/radio', iface: 'FormValueControl<string>' },
    { component: 'FuiSlider', entry: '/slider', iface: 'FormValueControl<number>' },
    { component: 'FuiSpinButton', entry: '/spinbutton', iface: 'FormValueControl<number | null>' },
    { component: 'FuiSwitch', entry: '/switch', iface: 'FormCheckboxControl' },
    { component: 'FuiCheckbox', entry: '/checkbox', iface: 'FormCheckboxControl' },
  ];

  protected readonly exampleSnippet = `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';

@Component({
  selector: 'app-signup',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, FuiButton, FuiField, FuiInput],
  template: \`
    <form novalidate (submit)="$event.preventDefault(); submit()">
      <fui-field
        label="Email"
        [required]="f.email().required()"
        [validationState]="showError(f.email()) ? 'error' : 'none'"
        [validationMessage]="showError(f.email()) ? f.email().errors()[0]?.message : undefined"
      >
        <fui-input [formField]="f.email" type="email" />
      </fui-field>
      <button fuiButton type="submit" appearance="primary">Submit</button>
    </form>
  \`,
})
export class Signup {
  protected readonly model = signal({ email: '', pet: '', accepted: false });
  protected readonly f = form(this.model, (path) => {
    required(path.email, { message: 'Email is required.' });
    email(path.email, { message: 'Enter a valid email address.' });
  });

  protected showError(state: { touched(): boolean; invalid(): boolean }): boolean {
    return state.touched() && state.invalid();
  }

  protected submit(): void {
    if (!this.f().valid()) {
      this.f().markAsTouched();
    }
  }
}`;

  protected showError(state: { touched(): boolean; invalid(): boolean }): boolean {
    return state.touched() && state.invalid();
  }

  protected submit(): void {
    if (this.signupForm().valid()) {
      this.submitted.set(true);
    } else {
      this.submitted.set(false);
      this.signupForm().markAsTouched();
    }
  }
}
