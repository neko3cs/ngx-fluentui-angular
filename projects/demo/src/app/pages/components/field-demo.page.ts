import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiField,
  FuiFieldControl,
  FuiFieldHint,
  FuiFieldLabel,
  type FuiFieldValidationState,
} from '@neko3cs/ngx-fluentui-angular/field';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton, FuiField, FuiFieldControl, FuiFieldLabel, FuiFieldHint],
  selector: 'app-field-demo-page',
  template: `
    <h1 class="demo-page-title">Field</h1>
    <p class="demo-lead">
      <code>&#64;neko3cs/ngx-fluentui-angular/field</code> — labels, hints and validation messages
      wired to the control through <code>aria-describedby</code> and <code>aria-invalid</code>.
    </p>

    <section class="demo-card" aria-label="Field showcase">
      <h3>Validation state (dynamic)</h3>
      <div class="demo-field-grid">
        <fui-field
          label="Email"
          required
          hint="Use your work email address."
          [validationState]="state()"
          [validationMessage]="message()"
        >
          <input
            fuiFieldControl
            class="demo-native-input"
            type="email"
            placeholder="name@example.com"
          />
        </fui-field>
      </div>
      <div class="demo-row">
        <button fuiButton type="button" size="small" (click)="state.set('error')">Error</button>
        <button fuiButton type="button" size="small" (click)="state.set('warning')">Warning</button>
        <button fuiButton type="button" size="small" (click)="state.set('success')">Success</button>
        <button fuiButton type="button" size="small" (click)="state.set('none')">None</button>
        <span class="demo-meta">validationState: {{ state() }}</span>
      </div>

      <h3>Static states</h3>
      <div class="demo-field-grid">
        <fui-field
          label="Password strength"
          validationState="warning"
          validationMessage="Consider adding a symbol for stronger security."
        >
          <input fuiFieldControl class="demo-native-input" type="password" value="password123" />
        </fui-field>
        <fui-field
          label="Display name"
          validationState="success"
          validationMessage="This display name is available."
        >
          <input fuiFieldControl class="demo-native-input" type="text" value="fluent-dev" />
        </fui-field>
        <fui-field label="Notes" validationState="none" hint="Optional additional details.">
          <input fuiFieldControl class="demo-native-input" type="text" />
        </fui-field>
      </div>

      <h3>Size &amp; orientation</h3>
      <div class="demo-field-grid">
        <fui-field label="Small field" size="small" hint="Compact typography">
          <input fuiFieldControl class="demo-native-input" type="text" />
        </fui-field>
        <fui-field label="Large field" size="large" hint="Prominent label typography">
          <input fuiFieldControl class="demo-native-input" type="text" />
        </fui-field>
        <fui-field orientation="horizontal" required hint="Aligned side-by-side with the input.">
          <span fuiFieldLabel>Horizontal <strong>slot</strong></span>
          <input fuiFieldControl class="demo-native-input" type="text" />
          <span fuiFieldHint>Custom <code>[fuiFieldHint]</code> slot</span>
        </fui-field>
      </div>
    </section>
  `,
})
export class FieldDemoPage {
  protected readonly state = signal<FuiFieldValidationState>('error');
  protected readonly message = computed<string | undefined>(() => {
    switch (this.state()) {
      case 'error':
        return 'Please enter a valid email address.';
      case 'warning':
        return 'External domain detected.';
      case 'success':
        return 'Email verified.';
      case 'none':
        return undefined;
    }
  });
}
