import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly, required } from '@angular/forms/signals';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { renderOnServer } from '../../testing/test-utils';
import { FuiRadio, FuiRadioGroup, type FuiRadioGroupLayout } from './radio';

const inputs = (el: Element) => [...el.querySelectorAll<HTMLInputElement>('input[type="radio"]')];

describe('FuiRadioGroup', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiRadio, FuiRadioGroup],
    template: `
      <fui-radio-group aria-label="Fruit" [layout]="layout()" [(value)]="value">
        @for (item of items(); track item) {
          <fui-radio [value]="item" [label]="item" [disabled]="item === 'banana'" />
        }
      </fui-radio-group>
      <fui-radio-group aria-label="Other"><fui-radio value="x">X</fui-radio></fui-radio-group>
    `,
  })
  class HostComponent {
    readonly items = signal(['apple', 'banana', 'cherry']);
    readonly value = signal('apple');
    readonly layout = signal<FuiRadioGroupLayout>('vertical');
    readonly group = viewChild.required(FuiRadioGroup);
  }

  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const groups = el.querySelectorAll<HTMLElement>('[role="radiogroup"]');
    return { fixture, host: fixture.componentInstance, group: groups[0], other: groups[1] };
  }

  it('shares one native name per group so the browser provides arrow key navigation', async () => {
    const { group, other } = await setup();
    const names = new Set(inputs(group).map((input) => input.name));
    expect(names.size).toBe(1);
    expect(names).not.toContain('');
    expect(inputs(other)[0].name).not.toBe([...names][0]);
    expect(group.getAttribute('aria-label')).toBe('Fruit');
  });

  it('selects radios and follows the bound value', async () => {
    const { fixture, host, group } = await setup();
    const [apple, banana, cherry] = inputs(group);
    expect(apple.checked).toBe(true);
    expect(banana.disabled).toBe(true);

    cherry.click();
    await fixture.whenStable();
    expect(host.value()).toBe('cherry');
    expect(apple.checked).toBe(false);

    host.value.set('apple');
    await fixture.whenStable();
    expect([apple.checked, cherry.checked]).toEqual([true, false]);
  });

  it('supports radios added and removed dynamically', async () => {
    const { fixture, host, group } = await setup();
    host.value.set('date');
    await fixture.whenStable();
    expect(inputs(group).some((input) => input.checked)).toBe(false);

    host.items.set(['cherry', 'date']);
    await fixture.whenStable();
    expect(inputs(group).map((input) => input.checked)).toEqual([false, true]);
  });

  it('focuses the selected radio, or the first enabled one', async () => {
    const { fixture, host, group } = await setup();
    host.value.set('cherry');
    await fixture.whenStable();
    host.group().focus();
    expect(document.activeElement).toBe(inputs(group)[2]);

    host.value.set('');
    await fixture.whenStable();
    host.group().focus();
    expect(document.activeElement).toBe(inputs(group)[0]);
  });

  it('stacks labels in the horizontal-stacked layout', async () => {
    const { fixture, host, group } = await setup();
    expect(group.querySelector('.fui-radio--label-below')).toBeNull();
    host.layout.set('horizontal-stacked');
    await fixture.whenStable();
    expect(group.classList).toContain('fui-radio-group__root--horizontal');
    expect(group.querySelectorAll('.fui-radio--label-below').length).toBe(3);
  });

  it('syncs [formField] state and associates with <fui-field>', async () => {
    @Component({
      imports: [FormField, FuiField, FuiRadio, FuiRadioGroup],
      template: `
        <fui-field label="Size" hint="Pick one">
          <fui-radio-group [formField]="f.size">
            <fui-radio value="s" label="S" /><fui-radio value="m" label="M" />
          </fui-radio-group>
        </fui-field>
        <button type="button">outside</button>
      `,
    })
    class FormHost {
      readonly model = signal({ size: '', mode: '' });
      readonly f = form(this.model, (p) => {
        required(p.size);
        disabled(p.size, ({ valueOf }) => valueOf(p.mode) === 'disabled');
        readonly(p.size, ({ valueOf }) => valueOf(p.mode) === 'readonly');
      });
    }
    const fixture = TestBed.createComponent(FormHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const group = el.querySelector('[role="radiogroup"]')!;
    const [small, medium] = inputs(el);
    const { model, f } = fixture.componentInstance;

    expect(group.getAttribute('aria-labelledby')).toBe(el.querySelector('.fui-field__label')!.id);
    expect(group.getAttribute('aria-describedby')).toBe(el.querySelector('.fui-field__hint')!.id);
    expect(group.getAttribute('aria-required')).toBe('true');

    small.focus();
    medium.focus();
    expect(f.size().touched()).toBe(false);
    el.querySelector('button')!.focus();
    await fixture.whenStable();
    expect(f.size().touched()).toBe(true);
    expect(group.getAttribute('aria-invalid')).toBe('true');

    medium.click();
    await fixture.whenStable();
    expect(model().size).toBe('m');
    expect(group.hasAttribute('aria-invalid')).toBe(false);

    model.update((m) => ({ ...m, mode: 'readonly' }));
    await fixture.whenStable();
    small.click();
    expect([model().size, small.checked, medium.checked]).toEqual(['m', false, true]);

    model.update((m) => ({ ...m, mode: 'disabled' }));
    await fixture.whenStable();
    expect([small.disabled, medium.disabled]).toEqual([true, true]);
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('role="radiogroup"');
  });
});
