import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly, required } from '@angular/forms/signals';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { renderOnServer } from '../../testing/test-utils';
import { FuiTextarea } from './textarea';

describe('FuiTextarea', () => {
  it('binds the value and reflects appearance, size and native attributes', async () => {
    @Component({
      imports: [FuiTextarea],
      template: `
        <fui-textarea
          id="notes"
          aria-label="Notes"
          name="notes"
          placeholder="Write"
          rows="4"
          maxLength="10"
          appearance="filled-darker"
          size="large"
          resize="vertical"
          [(value)]="text"
        />
      `,
    })
    class HostComponent {
      readonly text = signal('a');
    }
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = (fixture.nativeElement as HTMLElement).querySelector('fui-textarea')!;
    const area = host.querySelector('textarea')!;

    expect(area.value).toBe('a');
    expect([area.id, area.name, area.placeholder]).toEqual(['notes', 'notes', 'Write']);
    expect([area.rows, area.maxLength]).toEqual([4, 10]);
    expect(area.getAttribute('aria-label')).toBe('Notes');
    expect(area.style.resize).toBe('vertical');
    expect(host.id).toBe('');
    expect(host.classList).toContain('fui-textarea--filled-darker');
    expect(host.classList).toContain('fui-textarea--large');

    area.value = 'abc';
    area.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.text()).toBe('abc');

    fixture.componentInstance.text.set('');
    await fixture.whenStable();
    expect(area.value).toBe('');
  });

  it('syncs [formField] state and shows errors through <fui-field> after touch', async () => {
    @Component({
      imports: [FormField, FuiField, FuiTextarea],
      template: `
        <fui-field
          label="Notes"
          size="small"
          [required]="f.notes().required()"
          [validationMessage]="
            f.notes().touched() && f.notes().invalid() ? f.notes().errors()[0].message : undefined
          "
        >
          <fui-textarea [formField]="f.notes" />
        </fui-field>
      `,
    })
    class HostComponent {
      readonly model = signal({ notes: '', mode: '' });
      readonly f = form(this.model, (p) => {
        required(p.notes, { message: 'Required' });
        disabled(p.notes, ({ valueOf }) => valueOf(p.mode) === 'disabled');
        readonly(p.notes, ({ valueOf }) => valueOf(p.mode) === 'readonly');
      });
    }
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const area = el.querySelector('textarea')!;
    const { model, f } = fixture.componentInstance;

    expect(el.querySelector('label')!.htmlFor).toBe(area.id);
    expect(area.required).toBe(true);
    expect(area.hasAttribute('aria-invalid')).toBe(false);
    expect(el.querySelector('.fui-textarea--small')).not.toBeNull();

    area.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(f.notes().touched()).toBe(true);
    expect(area.getAttribute('aria-invalid')).toBe('true');
    const message = el.querySelector(`[id="${area.getAttribute('aria-describedby')}"]`);
    expect(message?.textContent).toContain('Required');

    area.value = 'hello';
    area.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(model().notes).toBe('hello');
    expect(area.hasAttribute('aria-invalid')).toBe(false);

    model.update((m) => ({ ...m, mode: 'disabled' }));
    await fixture.whenStable();
    expect(area.disabled).toBe(true);

    model.update((m) => ({ ...m, mode: 'readonly' }));
    await fixture.whenStable();
    expect([area.disabled, area.readOnly]).toEqual([false, true]);
  });

  it('renders on the server', async () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiTextarea],
      template: `<fui-textarea placeholder="ssr" />`,
    })
    class SsrRoot {}
    expect(await renderOnServer(SsrRoot)).toContain('placeholder="ssr"');
  });
});
