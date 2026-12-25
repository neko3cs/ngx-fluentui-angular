import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, max, min, readonly } from '@angular/forms/signals';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FluentProvider } from '@neko3cs/ngx-fluentui-angular/theme';
import { renderOnServer } from '../../testing/test-utils';
import { FuiSlider } from './slider';

function drag(input: HTMLInputElement, value: number): void {
  input.value = String(value);
  input.dispatchEvent(new Event('input'));
}

describe('FuiSlider', () => {
  it('binds the value and exposes range ARIA attributes and progress', async () => {
    @Component({
      imports: [FluentProvider, FuiSlider],
      template: `
        <fui-fluent-provider [dir]="dir()">
          <fui-slider
            aria-label="Volume"
            size="small"
            min="100"
            max="300"
            step="50"
            valueText="loud"
            [vertical]="vertical()"
            [(value)]="value"
          />
        </fui-fluent-provider>
      `,
    })
    class HostComponent {
      readonly value = signal(150);
      readonly vertical = signal(false);
      readonly dir = signal<'ltr' | 'rtl'>('ltr');
    }
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('fui-slider')!;
    const input = host.querySelector('input')!;
    const css = (name: string) => host.style.getPropertyValue(`--fui-slider-${name}`);

    // The value is above the native default maximum, so it must be written after `max`.
    expect(input.value).toBe('150');
    expect([input.min, input.max, input.step]).toEqual(['100', '300', '50']);
    for (const [name, value] of [
      ['valuemin', '100'],
      ['valuemax', '300'],
      ['valuenow', '150'],
      ['valuetext', 'loud'],
    ]) {
      expect(input.getAttribute(`aria-${name}`)).toBe(value);
    }
    expect([css('progress'), css('step'), css('direction')]).toEqual(['25%', '25%', '90deg']);
    expect(host.classList).toContain('fui-slider--small');

    drag(input, 200);
    await fixture.whenStable();
    expect(fixture.componentInstance.value()).toBe(200);
    expect(css('progress')).toBe('50%');

    fixture.componentInstance.dir.set('rtl');
    await fixture.whenStable();
    expect(css('direction')).toBe('-90deg');

    fixture.componentInstance.vertical.set(true);
    await fixture.whenStable();
    expect(css('direction')).toBe('0deg');
    expect(input.getAttribute('aria-orientation')).toBe('vertical');
  });

  it('takes min / max and state from [formField] and associates with <fui-field>', async () => {
    @Component({
      imports: [FormField, FuiField, FuiSlider],
      template: `<fui-field label="Level"><fui-slider [formField]="f.level" /></fui-field>`,
    })
    class HostComponent {
      readonly model = signal({ level: 4, mode: '' });
      readonly f = form(this.model, (p) => {
        min(p.level, 2);
        max(p.level, 6);
        disabled(p.level, ({ valueOf }) => valueOf(p.mode) === 'disabled');
        readonly(p.level, ({ valueOf }) => valueOf(p.mode) === 'readonly');
      });
    }
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input')!;
    const { model, f } = fixture.componentInstance;

    expect(el.querySelector('label')!.htmlFor).toBe(input.id);
    expect([input.min, input.max, input.value]).toEqual(['2', '6', '4']);

    drag(input, 5);
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(model().level).toBe(5);
    expect(f.level().touched()).toBe(true);

    model.update((m) => ({ ...m, mode: 'readonly' }));
    await fixture.whenStable();
    drag(input, 3);
    expect([model().level, input.value]).toEqual([5, '5']);

    model.update((m) => ({ ...m, mode: 'disabled' }));
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });

  it('renders on the server', async () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiSlider],
      template: `<fui-slider [value]="30" />`,
    })
    class SsrRoot {}
    expect(await renderOnServer(SsrRoot)).toContain('aria-valuenow="30"');
  });
});
