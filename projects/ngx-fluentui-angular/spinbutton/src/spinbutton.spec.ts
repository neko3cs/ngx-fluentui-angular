import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, max, min, readonly, required } from '@angular/forms/signals';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { press, renderOnServer } from '../../testing/test-utils';
import { FuiSpinButton } from './spinbutton';

describe('FuiSpinButton', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiSpinButton],
    template: `
      <fui-spin-button
        aria-label="Amount"
        appearance="filled-darker"
        size="small"
        [min]="min()"
        [max]="max()"
        [step]="step()"
        stepPage="5"
        [displayWith]="format()"
        [(value)]="value"
      />
    `,
  })
  class HostComponent {
    readonly value = signal<number | null>(3);
    readonly min = signal<number | undefined>(0);
    readonly max = signal<number | undefined>(10);
    readonly step = signal(1);
    readonly format = signal<(value: number) => string>(String);
  }

  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = (fixture.nativeElement as HTMLElement).querySelector('fui-spin-button')!;
    const input = el.querySelector('input')!;
    const [increment, decrement] = el.querySelectorAll('button');
    const type = async (text: string, commit: 'blur' | 'Enter' = 'blur') => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      if (commit === 'blur') {
        input.dispatchEvent(new Event('blur'));
      } else {
        press(input, 'Enter');
      }
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, el, input, increment, decrement, type };
  }

  afterEach(() => {
    vi.useRealTimers();
  });

  it('exposes spinbutton semantics and variants', async () => {
    const { el, input, increment } = await setup();
    expect(input.getAttribute('role')).toBe('spinbutton');
    for (const [name, value] of [
      ['valuemin', '0'],
      ['valuemax', '10'],
      ['valuenow', '3'],
      ['valuetext', '3'],
    ]) {
      expect(input.getAttribute(`aria-${name}`)).toBe(value);
    }
    expect(increment.tabIndex).toBe(-1);
    expect(el.classList).toContain('fui-spin-button--filled-darker');
    expect(el.classList).toContain('fui-spin-button--small');
  });

  it.each([
    ['ArrowUp', 4],
    ['ArrowDown', 2],
    ['PageUp', 8],
    ['PageDown', 0],
    ['Home', 0],
    ['End', 10],
  ])('%s changes the value to %i', async (key, expected) => {
    const { fixture, host, input } = await setup();
    const event = press(input, key);
    await fixture.whenStable();
    expect(event.defaultPrevented).toBe(true);
    expect(host.value()).toBe(expected);
    expect(input.value).toBe(String(expected));
  });

  it('leaves Home / End to the text field without min / max', async () => {
    const { fixture, host, input } = await setup();
    host.min.set(undefined);
    host.max.set(undefined);
    await fixture.whenStable();
    expect(press(input, 'Home').defaultPrevented).toBe(false);
    expect(press(input, 'End').defaultPrevented).toBe(false);
    expect(host.value()).toBe(3);
  });

  it('commits typed text on blur and Enter, clamping and rejecting invalid text', async () => {
    const { host, input, type } = await setup();
    await type('7');
    expect(host.value()).toBe(7);
    await type('99', 'Enter');
    expect([host.value(), input.value]).toEqual([10, '10']);
    await type('abc');
    expect([host.value(), input.value]).toEqual([10, '10']);
    await type('2.5');
    expect(host.value()).toBe(3);
    await type('');
    expect([host.value(), input.value]).toEqual([null, '']);
    expect(input.hasAttribute('aria-valuenow')).toBe(false);
  });

  it('steps from the typed text and avoids floating point noise', async () => {
    const { fixture, host, input } = await setup();
    host.step.set(0.1);
    host.value.set(0.2);
    await fixture.whenStable();
    press(input, 'ArrowUp');
    expect(host.value()).toBe(0.3);

    input.value = '5';
    input.dispatchEvent(new Event('input'));
    press(input, 'ArrowUp');
    expect(host.value()).toBe(5.1);
  });

  it('formats the value for display and aria-valuetext', async () => {
    const { fixture, host, input, type } = await setup();
    host.format.set((value) => `${value} pt`);
    await fixture.whenStable();
    expect(input.value).toBe('3 pt');
    expect(input.getAttribute('aria-valuetext')).toBe('3 pt');
    await type('6 pt');
    expect([host.value(), input.value]).toEqual([6, '6 pt']);
  });

  it('ignores IME navigation and cancels a draft on Escape', async () => {
    const { fixture, host, input } = await setup();
    input.value = '9';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', isComposing: true }));
    expect(host.value()).toBe(3);
    expect(press(input, 'Escape').defaultPrevented).toBe(true);
    await fixture.whenStable();
    expect(input.value).toBe('3');
  });
  it('spins while a stepper is held and stops at the bounds', async () => {
    const { fixture, host, increment, decrement } = await setup();
    vi.useFakeTimers();
    increment.dispatchEvent(new MouseEvent('mousedown', { button: 0 }));
    expect(host.value()).toBe(4);
    vi.advanceTimersByTime(299);
    expect(host.value()).toBe(4);
    vi.advanceTimersByTime(2701);
    expect(host.value()).toBe(10);
    host.value.set(5);
    vi.advanceTimersByTime(500);
    expect(host.value()).toBe(5);
    host.value.set(10);

    decrement.dispatchEvent(new MouseEvent('mousedown', { button: 0 }));
    document.dispatchEvent(new MouseEvent('mouseup'));
    vi.advanceTimersByTime(3000);
    expect(host.value()).toBe(9);

    // A press followed by its click is one step; a click alone comes from assistive technology.
    decrement.dispatchEvent(new MouseEvent('click', { detail: 1 }));
    expect(host.value()).toBe(9);
    decrement.dispatchEvent(new MouseEvent('click', { detail: 0 }));
    expect(host.value()).toBe(8);

    vi.useRealTimers();
    host.value.set(10);
    await fixture.whenStable();
    expect([increment.disabled, decrement.disabled]).toEqual([true, false]);
  });

  it('syncs [formField] state and associates with <fui-field>', async () => {
    @Component({
      imports: [FormField, FuiField, FuiSpinButton],
      template: `<fui-field label="Qty"><fui-spin-button [formField]="f.qty" /></fui-field>`,
    })
    class FormHost {
      readonly model = signal<{ qty: number | null; mode: string }>({ qty: null, mode: '' });
      readonly f = form(this.model, (p) => {
        required(p.qty);
        min(p.qty, 1);
        max(p.qty, 5);
        disabled(p.qty, ({ valueOf }) => valueOf(p.mode) === 'disabled');
        readonly(p.qty, ({ valueOf }) => valueOf(p.mode) === 'readonly');
      });
    }
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input')!;
    const { model, f } = fixture.componentInstance;

    expect(el.querySelector('label')!.htmlFor).toBe(input.id);
    expect(input.required).toBe(true);
    expect(input.getAttribute('aria-valuemax')).toBe('5');

    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(f.qty().touched()).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');

    press(input, 'ArrowUp');
    await fixture.whenStable();
    expect(model().qty).toBe(1);
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    input.value = '4';
    input.dispatchEvent(new Event('input'));
    f().reset();
    await fixture.whenStable();
    expect(input.value).toBe('1');
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect([model().qty, f.qty().dirty()]).toEqual([1, false]);

    model.update((m) => ({ ...m, mode: 'readonly' }));
    await fixture.whenStable();
    press(input, 'ArrowUp');
    expect(model().qty).toBe(1);
    expect(input.readOnly).toBe(true);

    model.update((m) => ({ ...m, mode: 'disabled' }));
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('role="spinbutton"');
  });
});
