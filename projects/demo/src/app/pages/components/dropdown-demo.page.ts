import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiDropdown, FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe, FormField, FuiButton, FuiDropdown, FuiOption, FuiField],
  selector: 'app-dropdown-demo-page',
  template: `
    <h1 class="demo-page-title">Dropdown</h1>
    <p class="demo-lead">
      <code>&#64;neko3cs/ngx-fluentui-angular/dropdown</code> — a Signal Forms
      <code>FormValueControl&lt;string&gt;</code> with <code>fui-option</code> children.
    </p>

    <section class="demo-card" aria-label="Dropdown keyboard">
      <h3>Keyboard</h3>
      <p>
        <kbd class="demo-kbd">Enter</kbd> / <kbd class="demo-kbd">Space</kbd> /
        <kbd class="demo-kbd">↓</kbd> open the list, <kbd class="demo-kbd">↑</kbd>
        <kbd class="demo-kbd">↓</kbd> move the active option,
        <kbd class="demo-kbd">Enter</kbd> selects, <kbd class="demo-kbd">Esc</kbd> closes.
      </p>
    </section>

    <section class="demo-card" aria-label="Dropdown showcase">
      <h3>Appearance &amp; placeholder</h3>
      <div class="demo-row">
        <fui-dropdown placeholder="outline (default)" aria-label="Outline">
          <fui-option value="cat">Cat</fui-option>
          <fui-option value="dog">Dog</fui-option>
          <fui-option value="fish" disabled>Fish (disabled option)</fui-option>
          <fui-option value="bird">Bird</fui-option>
        </fui-dropdown>
        <fui-dropdown appearance="underline" placeholder="underline" aria-label="Underline">
          <fui-option value="cat">Cat</fui-option>
          <fui-option value="dog">Dog</fui-option>
        </fui-dropdown>
        <fui-dropdown
          appearance="filled-darker"
          placeholder="filled-darker"
          aria-label="Filled darker"
        >
          <fui-option value="cat">Cat</fui-option>
          <fui-option value="dog">Dog</fui-option>
        </fui-dropdown>
        <fui-dropdown
          appearance="filled-lighter"
          placeholder="filled-lighter"
          aria-label="Filled lighter"
        >
          <fui-option value="cat">Cat</fui-option>
          <fui-option value="dog">Dog</fui-option>
        </fui-dropdown>
      </div>

      <h3>Size &amp; state</h3>
      <div class="demo-row">
        <fui-dropdown size="small" placeholder="small" aria-label="Small">
          <fui-option value="a">Option A</fui-option>
        </fui-dropdown>
        <fui-dropdown size="medium" placeholder="medium" aria-label="Medium">
          <fui-option value="a">Option A</fui-option>
        </fui-dropdown>
        <fui-dropdown size="large" placeholder="large" aria-label="Large">
          <fui-option value="a">Option A</fui-option>
        </fui-dropdown>
        <fui-dropdown disabled value="a" aria-label="Disabled">
          <fui-option value="a">Disabled</fui-option>
        </fui-dropdown>
      </div>

      <h3>Dynamic options (&#64;for)</h3>
      <div class="demo-row">
        <fui-dropdown [(value)]="fruit" placeholder="Pick a fruit" aria-label="Fruit">
          @for (item of fruits(); track item.id) {
            <fui-option [value]="item.id">{{ item.label }}</fui-option>
          }
        </fui-dropdown>
        <button fuiButton type="button" (click)="swapped.set(!swapped())">Swap options</button>
        <span class="demo-meta">value: {{ fruit() || '(none)' }}</span>
      </div>
    </section>

    <section class="demo-card" aria-label="Dropdown Signal Forms">
      <h3>Signal Forms + &lt;fui-field&gt; validation</h3>
      <form class="demo-field-grid" (submit)="$event.preventDefault(); submit()">
        <fui-field
          label="Favorite pet"
          [required]="f.pet().required()"
          [validationState]="showError() ? 'error' : 'none'"
          [validationMessage]="showError() ? f.pet().errors()[0]?.message : undefined"
        >
          <fui-dropdown [formField]="f.pet" placeholder="Select a pet">
            <fui-option value="cat">Cat</fui-option>
            <fui-option value="dog">Dog</fui-option>
            <fui-option value="bird">Bird</fui-option>
          </fui-dropdown>
        </fui-field>
        <div class="demo-row">
          <button fuiButton type="submit" appearance="primary">Submit</button>
          <span class="demo-meta">Model: {{ model() | json }} · Submitted: {{ submitted() }}</span>
        </div>
      </form>
    </section>
  `,
})
export class DropdownDemoPage {
  protected readonly fruit = signal('banana');
  protected readonly swapped = signal(false);
  protected readonly fruits = computed(() =>
    this.swapped()
      ? [
          { id: 'banana', label: 'Banana (swapped)' },
          { id: 'mango', label: 'Mango' },
        ]
      : [
          { id: 'apple', label: 'Apple' },
          { id: 'banana', label: 'Banana' },
          { id: 'cherry', label: 'Cherry' },
        ],
  );

  protected readonly submitted = signal(0);
  protected readonly model = signal({ pet: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.pet, { message: 'Please select a pet.' });
  });

  protected showError(): boolean {
    return this.f.pet().touched() && this.f.pet().invalid();
  }

  protected submit(): void {
    if (this.f().valid()) {
      this.submitted.update((n) => n + 1);
    } else {
      this.f().markAsTouched();
    }
  }
}
