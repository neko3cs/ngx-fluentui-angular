import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly, required } from '@angular/forms/signals';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { renderOnServer } from '../../testing/test-utils';
import { FuiSelect } from './select';

function choose(select: HTMLSelectElement, value: string): void {
  select.value = value;
  select.dispatchEvent(new Event('change'));
}

describe('FuiSelect', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiSelect],
    template: `
      <fui-select aria-label="Color" appearance="underline" size="large" [(value)]="value">
        @for (item of items(); track item) {
          <option [value]="item">{{ item }}</option>
        }
      </fui-select>
    `,
  })
  class HostComponent {
    readonly items = signal(['red', 'green']);
    readonly value = signal('green');
  }

  it('syncs the selection in both directions, including options added later', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = (fixture.nativeElement as HTMLElement).querySelector('fui-select')!;
    const select = host.querySelector('select')!;
    const { items, value } = fixture.componentInstance;

    expect(select.value).toBe('green');
    expect(select.getAttribute('aria-label')).toBe('Color');
    expect(host.classList).toContain('fui-select--underline');
    expect(host.classList).toContain('fui-select--large');

    choose(select, 'red');
    expect(value()).toBe('red');

    value.set('blue');
    await fixture.whenStable();
    expect(select.selectedIndex).toBe(-1);

    items.set(['red', 'green', 'blue']);
    await fixture.whenStable();
    expect(select.value).toBe('blue');
  });

  it('syncs [formField] state and associates with <fui-field>', async () => {
    @Component({
      imports: [FormField, FuiField, FuiSelect],
      template: `
        <fui-field label="Color">
          <fui-select [formField]="f.color">
            <option value="">Choose</option>
            <option value="red">Red</option>
          </fui-select>
        </fui-field>
      `,
    })
    class FormHost {
      readonly model = signal({ color: '', mode: '' });
      readonly f = form(this.model, (p) => {
        required(p.color);
        disabled(p.color, ({ valueOf }) => valueOf(p.mode) === 'disabled');
        readonly(p.color, ({ valueOf }) => valueOf(p.mode) === 'readonly');
      });
    }
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const select = el.querySelector('select')!;
    const { model, f } = fixture.componentInstance;

    expect(el.querySelector('label')!.htmlFor).toBe(select.id);
    expect(select.required).toBe(true);
    select.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(f.color().touched()).toBe(true);
    expect(select.getAttribute('aria-invalid')).toBe('true');

    choose(select, 'red');
    await fixture.whenStable();
    expect(model().color).toBe('red');
    expect(select.hasAttribute('aria-invalid')).toBe(false);

    model.update((m) => ({ ...m, mode: 'readonly' }));
    await fixture.whenStable();
    choose(select, '');
    expect([model().color, select.value]).toEqual(['red', 'red']);

    model.update((m) => ({ ...m, mode: 'disabled' }));
    await fixture.whenStable();
    expect(select.disabled).toBe(true);
  });

  it('renders on the server', async () => {
    const html = await renderOnServer(HostComponent);
    expect(html).toMatch(/<option value="green" selected[^>]*>/);
    expect(html).toContain('<option value="red">red</option>');
  });
});
