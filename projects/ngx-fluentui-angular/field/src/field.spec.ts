import { APP_ID, Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import {
  FuiField,
  FuiFieldHint,
  FuiFieldLabel,
  FuiFieldValidationIcon,
  FuiFieldValidationMessage,
} from './field';
import {
  FUI_FIELD_CONTEXT,
  type FuiFieldOrientation,
  type FuiFieldSize,
  type FuiFieldValidationState,
} from './field-context';
import { FuiFieldControl } from './field-control';

describe('FuiField', () => {
  it('renders label, required indicator, validation message, hint, and associates ARIA attributes with [fuiFieldControl]', async () => {
    @Component({
      imports: [FuiField, FuiFieldControl],
      template: `
        <fui-field
          [label]="label()"
          [required]="required()"
          [hint]="hint()"
          [validationState]="validationState()"
          [validationMessage]="validationMessage()"
        >
          <input fuiFieldControl type="text" />
        </fui-field>
      `,
    })
    class HostComponent {
      readonly label = signal('Email');
      readonly required = signal(true);
      readonly hint = signal('Work email address');
      readonly validationState = signal<FuiFieldValidationState | undefined>(undefined);
      readonly validationMessage = signal<string | undefined>('Invalid email');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const field = fixture.nativeElement.querySelector('fui-field') as HTMLElement;
    const label = field.querySelector('label.fui-field__label') as HTMLLabelElement;
    const input = field.querySelector('input') as HTMLInputElement;
    const validationEl = field.querySelector('.fui-field__validation-message') as HTMLElement;
    const hintEl = field.querySelector('.fui-field__hint') as HTMLElement;

    // Default validationState is 'error' when validationMessage is provided
    expect(field.classList.contains('fui-field--error')).toBe(true);
    expect(label.textContent).toContain('Email');
    expect(label.querySelector('.fui-field__required')?.textContent).toBe('*');
    expect(label.getAttribute('for')).toBe(input.id);
    expect(input.id).toMatch(/fui-field-\d+-control$/);

    expect(validationEl.getAttribute('role')).toBe('alert');
    expect(validationEl.querySelector('.fui-field__validation-icon svg')).not.toBeNull();
    expect(validationEl.textContent).toContain('Invalid email');
    expect(hintEl.textContent?.trim()).toBe('Work email address');

    expect(input.getAttribute('aria-describedby')).toBe(`${validationEl.id} ${hintEl.id}`);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.hasAttribute('required')).toBe(true);

    // Switch to warning: role="alert" remains, aria-invalid is cleared
    fixture.componentInstance.validationState.set('warning');
    await fixture.whenStable();
    expect(field.classList.contains('fui-field--warning')).toBe(true);
    expect(field.classList.contains('fui-field--error')).toBe(false);
    expect(validationEl.getAttribute('role')).toBe('alert');
    expect(input.getAttribute('aria-invalid')).toBeNull();

    // Switch to success: role="alert" is cleared, icon renders
    fixture.componentInstance.validationState.set('success');
    await fixture.whenStable();
    expect(field.classList.contains('fui-field--success')).toBe(true);
    expect(validationEl.getAttribute('role')).toBeNull();
    expect(validationEl.querySelector('.fui-field__validation-icon svg')).not.toBeNull();

    // Switch to none: no icon, no role
    fixture.componentInstance.validationState.set('none');
    await fixture.whenStable();
    expect(validationEl.querySelector('.fui-field__validation-icon')).toBeNull();
    expect(validationEl.getAttribute('role')).toBeNull();

    // Clear validation message: aria-describedby points only to hint
    fixture.componentInstance.validationMessage.set(undefined);
    fixture.componentInstance.validationState.set(undefined);
    await fixture.whenStable();
    expect(field.querySelector('.fui-field__validation-message')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBe(hintEl.id);
  });

  it('reactively updates size and orientation classes in zoneless mode', async () => {
    @Component({
      imports: [FuiField, FuiFieldControl],
      template: `
        <fui-field label="Username" [size]="size()" [orientation]="orientation()">
          <input fuiFieldControl type="text" />
        </fui-field>
      `,
    })
    class HostComponent {
      readonly size = signal<FuiFieldSize>('medium');
      readonly orientation = signal<FuiFieldOrientation>('vertical');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const field = fixture.nativeElement.querySelector('fui-field') as HTMLElement;
    expect(field.classList.contains('fui-field--small')).toBe(false);
    expect(field.classList.contains('fui-field--large')).toBe(false);
    expect(field.classList.contains('fui-field--horizontal')).toBe(false);

    fixture.componentInstance.size.set('small');
    fixture.componentInstance.orientation.set('horizontal');
    await fixture.whenStable();
    expect(field.classList.contains('fui-field--small')).toBe(true);
    expect(field.classList.contains('fui-field--horizontal')).toBe(true);

    fixture.componentInstance.size.set('large');
    await fixture.whenStable();
    expect(field.classList.contains('fui-field--small')).toBe(false);
    expect(field.classList.contains('fui-field--large')).toBe(true);
  });

  it('preserves and merges user-specified id, aria-describedby, aria-invalid, and supports non-native controls', async () => {
    @Component({
      imports: [FuiField, FuiFieldControl],
      template: `
        <fui-field label="Custom Control" required hint="Helper" validationMessage="Required">
          <div
            fuiFieldControl
            id="custom-combobox"
            role="combobox"
            aria-describedby="external-desc"
          ></div>
        </fui-field>
      `,
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    const control = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
    const validationEl = fixture.nativeElement.querySelector(
      '.fui-field__validation-message',
    ) as HTMLElement;
    const hintEl = fixture.nativeElement.querySelector('.fui-field__hint') as HTMLElement;

    expect(control.id).toBe('custom-combobox');
    expect(label.getAttribute('for')).toBe('custom-combobox');
    // Non-labelable element receives aria-labelledby pointing to the <label> id
    expect(control.getAttribute('aria-labelledby')).toBe(label.id);
    expect(control.getAttribute('aria-describedby')).toBe(
      `${validationEl.id} ${hintEl.id} external-desc`,
    );
    expect(control.getAttribute('aria-invalid')).toBe('true');
    // Non-native control receives aria-required instead of native required attribute
    expect(control.hasAttribute('required')).toBe(false);
    expect(control.getAttribute('aria-required')).toBe('true');
  });

  it('sets aria-labelledby when controlId and child id differ, preserves user aria-labelledby, and supports grammar/spelling aria-invalid', async () => {
    @Component({
      imports: [FuiField, FuiFieldControl],
      template: `
        <fui-field class="mismatch" label="Mismatch" controlId="field-a">
          <input fuiFieldControl id="child-b" aria-invalid="grammar" />
        </fui-field>
        <fui-field class="explicit-lbl" label="Auto Label">
          <div fuiFieldControl role="combobox" aria-labelledby="custom-label-id"></div>
        </fui-field>
      `,
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const mismatchLabel = fixture.nativeElement.querySelector(
      '.mismatch label',
    ) as HTMLLabelElement;
    const mismatchInput = fixture.nativeElement.querySelector(
      '.mismatch input',
    ) as HTMLInputElement;
    const explicitControl = fixture.nativeElement.querySelector(
      '.explicit-lbl [role="combobox"]',
    ) as HTMLElement;

    expect(mismatchLabel.getAttribute('for')).toBe('field-a');
    expect(mismatchInput.id).toBe('child-b');
    expect(mismatchInput.getAttribute('aria-labelledby')).toBe(mismatchLabel.id);
    expect(mismatchInput.getAttribute('aria-invalid')).toBe('grammar');
    expect(explicitControl.getAttribute('aria-labelledby')).toBe('custom-label-id');
  });

  it('does not capture nested <fui-field> slots or inner controls on an outer field', async () => {
    @Component({
      imports: [FuiField, FuiFieldControl, FuiFieldLabel, FuiFieldHint],
      template: `
        <fui-field class="outer">
          <fui-field class="inner">
            <span fuiFieldLabel>Inner Label</span>
            <input fuiFieldControl id="inner-input" />
            <span fuiFieldHint>Inner Hint</span>
          </fui-field>
        </fui-field>
      `,
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const outer = fixture.nativeElement.querySelector('.outer') as HTMLElement;
    const inner = fixture.nativeElement.querySelector('.inner') as HTMLElement;

    expect(outer.querySelector(':scope > label.fui-field__label')).toBeNull();
    expect(outer.querySelector(':scope > .fui-field__hint')).toBeNull();
    expect(inner.querySelector(':scope > label.fui-field__label')?.getAttribute('for')).toBe(
      'inner-input',
    );
    expect(inner.querySelector(':scope > .fui-field__hint')?.textContent?.trim()).toBe(
      'Inner Hint',
    );
  });

  it('prefixes generated IDs with non-default APP_ID', async () => {
    @Component({
      imports: [FuiField, FuiFieldControl],
      template: ` <fui-field label="Scoped"><input fuiFieldControl /></fui-field> `,
    })
    class HostComponent {}

    TestBed.configureTestingModule({
      providers: [{ provide: APP_ID, useValue: 'portal' }],
    });

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.id).toMatch(/^portal-fui-field-\d+-control$/);
  });

  it('integrates with Angular Signal Forms ([formField]) for required and validation error display', async () => {
    @Component({
      imports: [FuiField, FuiFieldControl, FormField],
      template: `
        <fui-field
          label="Email"
          [required]="userForm.email().required()"
          [validationMessage]="userForm.email().errors()[0]?.message"
        >
          <input fuiFieldControl [formField]="userForm.email" type="email" />
        </fui-field>
      `,
    })
    class SignalFormHostComponent {
      readonly model = signal({ email: '' });
      readonly userForm = form(this.model, (path) => {
        required(path.email, { message: 'Email is required' });
      });
    }

    const fixture = TestBed.createComponent(SignalFormHostComponent);
    await fixture.whenStable();

    const field = fixture.nativeElement.querySelector('fui-field') as HTMLElement;
    const input = field.querySelector('input') as HTMLInputElement;

    expect(field.querySelector('.fui-field__required')?.textContent).toBe('*');
    expect(field.querySelector('.fui-field__validation-message')?.textContent).toContain(
      'Email is required',
    );
    expect(input.hasAttribute('required')).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');

    // Updating the Signal Forms model clears the error and aria-invalid
    fixture.componentInstance.model.set({ email: 'dev@example.com' });
    await fixture.whenStable();

    expect(field.querySelector('.fui-field__validation-message')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('keeps label[for] pointing to the first registered control when a secondary control is added and removed', async () => {
    @Component({
      imports: [FuiField, FuiFieldControl],
      template: `
        <fui-field label="Multi">
          <input fuiFieldControl id="first-input" />
          @if (showSecond()) {
            <input fuiFieldControl id="second-input" />
          }
        </fui-field>
      `,
    })
    class HostComponent {
      readonly showSecond = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    expect(label.getAttribute('for')).toBe('first-input');

    fixture.componentInstance.showSecond.set(true);
    await fixture.whenStable();
    expect(label.getAttribute('for')).toBe('first-input');

    fixture.componentInstance.showSecond.set(false);
    await fixture.whenStable();
    expect(label.getAttribute('for')).toBe('first-input');
  });

  it('projects custom label, hint, validationMessage, and validationIcon slots', async () => {
    @Component({
      imports: [
        FuiField,
        FuiFieldControl,
        FuiFieldLabel,
        FuiFieldHint,
        FuiFieldValidationMessage,
        FuiFieldValidationIcon,
      ],
      template: `
        <fui-field validationState="warning">
          <span fuiFieldLabel class="custom-label">Rich <strong>Label</strong></span>
          <input fuiFieldControl type="text" />
          <span fuiFieldValidationIcon class="custom-icon">!</span>
          <span fuiFieldValidationMessage class="custom-msg">Custom warning</span>
          <span fuiFieldHint class="custom-hint">Custom hint</span>
        </fui-field>
      `,
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const field = fixture.nativeElement.querySelector('fui-field') as HTMLElement;
    const input = field.querySelector('input') as HTMLInputElement;
    const validationEl = field.querySelector('.fui-field__validation-message') as HTMLElement;
    const hintEl = field.querySelector('.fui-field__hint') as HTMLElement;

    expect(field.querySelector('label .custom-label')).not.toBeNull();
    expect(field.querySelector('.fui-field__validation-icon .custom-icon')).not.toBeNull();
    expect(field.querySelector('.fui-field__validation-icon svg')).toBeNull();
    expect(validationEl.querySelector('.custom-msg')).not.toBeNull();
    expect(hintEl.querySelector('.custom-hint')).not.toBeNull();
    expect(input.getAttribute('aria-describedby')).toBe(`${validationEl.id} ${hintEl.id}`);
  });

  it('provides reactive FUI_FIELD_CONTEXT to custom descendant form controls', async () => {
    @Component({
      selector: 'fui-test-control',
      template: `
        <span class="ctx-state">{{ ctx?.validationState() }}</span>
        <span class="ctx-invalid">{{ ctx?.invalid() }}</span>
        <span class="ctx-size">{{ ctx?.size() }}</span>
        <span class="ctx-label-id">{{ ctx?.labelId() }}</span>
      `,
    })
    class TestConsumerControl {
      protected readonly ctx = inject(FUI_FIELD_CONTEXT, { optional: true });
    }

    @Component({
      imports: [FuiField, TestConsumerControl],
      template: `
        <fui-field label="Consumer" [size]="size()" [validationState]="state()">
          <fui-test-control />
        </fui-field>
      `,
    })
    class HostComponent {
      readonly size = signal<FuiFieldSize>('small');
      readonly state = signal<FuiFieldValidationState>('error');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    expect(fixture.nativeElement.querySelector('.ctx-state')?.textContent).toBe('error');
    expect(fixture.nativeElement.querySelector('.ctx-invalid')?.textContent).toBe('true');
    expect(fixture.nativeElement.querySelector('.ctx-size')?.textContent).toBe('small');
    expect(fixture.nativeElement.querySelector('.ctx-label-id')?.textContent).toBe(label.id);

    fixture.componentInstance.size.set('large');
    fixture.componentInstance.state.set('success');
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.ctx-state')?.textContent).toBe('success');
    expect(fixture.nativeElement.querySelector('.ctx-invalid')?.textContent).toBe('false');
    expect(fixture.nativeElement.querySelector('.ctx-size')?.textContent).toBe('large');
  });

  it('hydrates SSR-rendered <fui-field> with deterministic matching IDs and updates ARIA reactively', async () => {
    const sharedMessage = signal<string | undefined>('Required field');

    @Component({
      selector: 'fui-field-ssr-root',
      imports: [FuiField, FuiFieldControl],
      template: `
        <fui-field label="Full name" required hint="As shown on ID" [validationMessage]="msg()">
          <input fuiFieldControl class="ssr-input" type="text" />
        </fui-field>
      `,
    })
    class SsrFieldRootComponent {
      readonly msg = sharedMessage;
    }

    const ssrHtml = await renderApplication(
      (context) =>
        bootstrapApplication(
          SsrFieldRootComponent,
          { providers: [provideServerRendering(), provideClientHydration()] },
          context,
        ),
      {
        document:
          '<!doctype html><html><body><fui-field-ssr-root></fui-field-ssr-root></body></html>',
      },
    );

    expect(ssrHtml).toContain('for="fui-field-1-control"');
    expect(ssrHtml).toContain('id="fui-field-1-control"');
    expect(ssrHtml).toContain('aria-invalid="true"');

    const bodyMatch = ssrHtml.match(/<body>([\s\S]*)<\/body>/);
    expect(bodyMatch).not.toBeNull();
    document.body.innerHTML = bodyMatch![1];

    const ssrInput = document.querySelector('.ssr-input') as HTMLInputElement;
    const ssrLabel = document.querySelector('label.fui-field__label') as HTMLLabelElement;

    const appRef = await bootstrapApplication(SsrFieldRootComponent, {
      providers: [provideClientHydration()],
    });

    try {
      await appRef.whenStable();

      const input = document.querySelector('.ssr-input') as HTMLInputElement;
      const label = document.querySelector('label.fui-field__label') as HTMLLabelElement;

      // Verify true DOM hydration without mismatch
      expect(input).toBe(ssrInput);
      expect(label).toBe(ssrLabel);
      expect(label.getAttribute('for')).toBe(input.id);
      expect(input.getAttribute('aria-invalid')).toBe('true');

      // Clearing validation error after hydration removes aria-invalid and updates aria-describedby
      sharedMessage.set(undefined);
      await appRef.whenStable();

      expect(input.getAttribute('aria-invalid')).toBeNull();
      expect(input.getAttribute('aria-describedby')).toBe('fui-field-1-hint');
    } finally {
      appRef.destroy();
      document.body.innerHTML = '';
    }
  });
});
