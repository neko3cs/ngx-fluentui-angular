import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, email, form, minLength, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FuiInput,
  FuiInputContentAfter,
  FuiInputContentBefore,
} from '@neko3cs/ngx-fluentui-angular/input';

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
  template: `
    <h1 class="demo-page-title">Input</h1>
    <p class="demo-lead">
      <code>&#64;neko3cs/ngx-fluentui-angular/input</code> — a Signal Forms
      <code>FormValueControl&lt;string&gt;</code>.
    </p>

    <section class="demo-card" aria-label="Input showcase">
      <h3>Appearance</h3>
      <div class="demo-field-grid">
        <fui-input placeholder="outline (default)" aria-label="Outline" />
        <fui-input appearance="underline" placeholder="underline" aria-label="Underline" />
        <fui-input
          appearance="filled-darker"
          placeholder="filled-darker"
          aria-label="Filled darker"
        />
        <fui-input
          appearance="filled-lighter"
          placeholder="filled-lighter"
          aria-label="Filled lighter"
        />
      </div>

      <h3>Size</h3>
      <div class="demo-field-grid">
        <fui-input size="small" placeholder="small" aria-label="Small" />
        <fui-input size="medium" placeholder="medium" aria-label="Medium" />
        <fui-input size="large" placeholder="large" aria-label="Large" />
      </div>

      <h3>contentBefore / contentAfter</h3>
      <div class="demo-field-grid">
        <fui-input placeholder="Search" aria-label="Search" type="search">
          <span fuiInputContentBefore aria-hidden="true">🔍</span>
          <span fuiInputContentAfter>.com</span>
        </fui-input>
      </div>

      <h3>disabled / readonly</h3>
      <div class="demo-field-grid">
        <fui-input placeholder="Disabled" aria-label="Disabled" disabled />
        <fui-input aria-label="Readonly" readonly value="Read only" />
      </div>
    </section>

    <section class="demo-card" aria-label="Input Signal Forms">
      <h3>Signal Forms + &lt;fui-field&gt; validation</h3>
      <form class="demo-field-grid" (submit)="$event.preventDefault(); submit()">
        <fui-field
          label="Name"
          [required]="f.name().required()"
          [validationState]="showError(f.name()) ? 'error' : 'none'"
          [validationMessage]="showError(f.name()) ? f.name().errors()[0]?.message : undefined"
        >
          <fui-input [formField]="f.name" placeholder="Your name" />
        </fui-field>
        <fui-field
          label="Email"
          [required]="f.email().required()"
          hint="Used for notifications."
          [validationState]="showError(f.email()) ? 'error' : 'none'"
          [validationMessage]="showError(f.email()) ? f.email().errors()[0]?.message : undefined"
        >
          <fui-input [formField]="f.email" type="email" appearance="filled-lighter" />
        </fui-field>
        <div class="demo-row">
          <button fuiButton type="submit" appearance="primary">Submit</button>
          <span class="demo-meta">Model: {{ model() | json }} · Submitted: {{ submitted() }}</span>
        </div>
      </form>
    </section>
  `,
})
export class InputDemoPage {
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
