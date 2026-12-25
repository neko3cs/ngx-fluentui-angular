import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly, required } from '@angular/forms/signals';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { renderOnServer } from '../../testing/test-utils';
import { FuiSwitch, type FuiSwitchLabelPosition } from './switch';

describe('FuiSwitch', () => {
  it('toggles with role="switch" and reflects label position and size', async () => {
    @Component({
      imports: [FuiSwitch],
      template: `
        <fui-switch label="Wi-Fi" size="small" [labelPosition]="position()" [(checked)]="on" />
      `,
    })
    class HostComponent {
      readonly on = signal(false);
      readonly position = signal<FuiSwitchLabelPosition>('after');
    }
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = (fixture.nativeElement as HTMLElement).querySelector('fui-switch')!;
    const input = host.querySelector('input')!;

    expect(input.getAttribute('role')).toBe('switch');
    expect(input.getAttribute('aria-checked')).toBe('false');
    expect(input.labels![0].textContent).toContain('Wi-Fi');
    expect(host.classList).toContain('fui-switch--small');

    host.querySelector<HTMLElement>('.fui-switch__label')!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.on()).toBe(true);
    expect(input.getAttribute('aria-checked')).toBe('true');
    expect(host.classList).toContain('fui-switch--checked');

    for (const position of ['before', 'above'] as const) {
      fixture.componentInstance.position.set(position);
      await fixture.whenStable();
      expect(host.classList).toContain(`fui-switch--label-${position}`);
    }
  });

  it('syncs [formField] state and associates with <fui-field>', async () => {
    @Component({
      imports: [FormField, FuiField, FuiSwitch],
      template: `
        <fui-field label="Terms" hint="Read them"><fui-switch [formField]="f.on" /></fui-field>
      `,
    })
    class HostComponent {
      readonly model = signal({ on: false, mode: '' });
      readonly f = form(this.model, (p) => {
        required(p.on);
        disabled(p.on, ({ valueOf }) => valueOf(p.mode) === 'disabled');
        readonly(p.on, ({ valueOf }) => valueOf(p.mode) === 'readonly');
      });
    }
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input')!;
    const { model, f } = fixture.componentInstance;

    expect(el.querySelector<HTMLLabelElement>('.fui-field__label')!.htmlFor).toBe(input.id);
    expect(input.getAttribute('aria-describedby')).toBe(el.querySelector('.fui-field__hint')!.id);
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(f.on().touched()).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');

    input.click();
    await fixture.whenStable();
    expect(model().on).toBe(true);
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    model.update((m) => ({ ...m, mode: 'readonly' }));
    await fixture.whenStable();
    input.click();
    expect([model().on, input.checked]).toEqual([true, true]);

    model.set({ on: false, mode: 'disabled' });
    await fixture.whenStable();
    expect([input.disabled, input.checked]).toEqual([true, false]);
  });

  it('renders on the server', async () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiSwitch],
      template: `<fui-switch label="ssr" [checked]="true" />`,
    })
    class SsrRoot {}
    expect(await renderOnServer(SsrRoot)).toContain('role="switch"');
  });
});
