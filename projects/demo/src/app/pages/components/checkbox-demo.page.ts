import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiCheckbox } from '@neko3cs/ngx-fluentui-angular/checkbox';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe, FormField, FuiButton, FuiCheckbox, FuiField],
  selector: 'app-checkbox-demo-page',
  template: `
    <h1 class="demo-page-title">Checkbox</h1>
    <p class="demo-lead">
      <code>&#64;neko3cs/ngx-fluentui-angular/checkbox</code> — a Signal Forms
      <code>FormCheckboxControl</code> with <code>checked</code> and
      <code>indeterminate</code> models.
    </p>

    <section class="demo-card" aria-label="Checkbox showcase">
      <h3>Select all (checked / indeterminate)</h3>
      <div class="demo-row">
        <fui-checkbox
          label="Select all"
          [checked]="allChecked()"
          [indeterminate]="someChecked() && !allChecked()"
          (checkedChange)="setAll($event)"
        />
      </div>
      <div class="demo-row">
        @for (item of items(); track item.id) {
          <fui-checkbox
            [label]="item.label"
            [checked]="item.checked"
            (checkedChange)="toggle(item.id, $event)"
          />
        }
      </div>

      <h3>States</h3>
      <div class="demo-row">
        <fui-checkbox label="Unchecked" />
        <fui-checkbox label="Checked" [(checked)]="demoChecked" />
        <fui-checkbox label="Disabled" disabled />
        <fui-checkbox label="Disabled checked" disabled [checked]="true" />
      </div>
      <span class="demo-meta">checked: {{ demoChecked() }}</span>

      <h3>Size, shape, labelPosition</h3>
      <div class="demo-row">
        <fui-checkbox label="Medium" [checked]="true" />
        <fui-checkbox label="Large" size="large" [checked]="true" />
        <fui-checkbox label="Circular" shape="circular" [checked]="true" />
        <fui-checkbox label="Label before" labelPosition="before" [checked]="true" />
      </div>
    </section>

    <section class="demo-card" aria-label="Checkbox Signal Forms">
      <h3>Signal Forms + &lt;fui-field&gt; validation</h3>
      <form class="demo-field-grid" (submit)="$event.preventDefault(); submit()">
        <fui-field
          label="Terms"
          [required]="f.accepted().required()"
          [validationState]="showError() ? 'error' : 'none'"
          [validationMessage]="showError() ? f.accepted().errors()[0]?.message : undefined"
        >
          <fui-checkbox [formField]="f.accepted" label="I agree to the terms of service" />
        </fui-field>
        <div class="demo-row">
          <button fuiButton type="submit" appearance="primary">Accept</button>
          <span class="demo-meta">Model: {{ model() | json }} · Submitted: {{ submitted() }}</span>
        </div>
      </form>
    </section>
  `,
})
export class CheckboxDemoPage {
  protected readonly demoChecked = signal(true);
  protected readonly items = signal([
    { id: 'a', label: 'Option A', checked: true },
    { id: 'b', label: 'Option B', checked: false },
    { id: 'c', label: 'Option C', checked: false },
  ]);
  protected readonly allChecked = computed(() => this.items().every((i) => i.checked));
  protected readonly someChecked = computed(() => this.items().some((i) => i.checked));

  protected setAll(checked: boolean): void {
    this.items.update((list) => list.map((i) => ({ ...i, checked })));
  }

  protected toggle(id: string, checked: boolean): void {
    this.items.update((list) => list.map((i) => (i.id === id ? { ...i, checked } : i)));
  }

  protected readonly submitted = signal(0);
  protected readonly model = signal({ accepted: false });
  protected readonly f = form(this.model, (path) => {
    required(path.accepted, { message: 'You must accept the terms.' });
  });

  protected showError(): boolean {
    return this.f.accepted().touched() && this.f.accepted().invalid();
  }

  protected submit(): void {
    if (this.f().valid()) {
      this.submitted.update((n) => n + 1);
    } else {
      this.f().markAsTouched();
    }
  }
}
