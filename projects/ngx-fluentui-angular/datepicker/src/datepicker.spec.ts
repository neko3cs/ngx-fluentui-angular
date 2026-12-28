import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly, required } from '@angular/forms/signals';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FluentProvider, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { press, renderOnServer } from '../../testing/test-utils';
import { FuiDatePicker } from './datepicker';
import {
  type FuiDatePickerValidationResult,
  defaultFormatDate,
  defaultParseDateFromString,
} from './datepicker-utils';

const day = (month: number, date: number) => new Date(2025, month - 1, date);
const popup = () => document.querySelector<HTMLElement>('.fui-datepicker__popup');
const calendarDay = (label: string) =>
  popup()!.querySelector<HTMLButtonElement>(`.fui-calendar__day[aria-label="${label}"]`)!;

@Component({
  selector: 'fui-ssr-root',
  imports: [FuiDatePicker],
  template: `
    <fui-datepicker
      aria-label="Due date"
      placeholder="Pick"
      size="large"
      appearance="underline"
      [(value)]="value"
      [(open)]="open"
      [today]="today"
      [allowTextInput]="text()"
      [disableAutoFocus]="noAutoFocus()"
      [clearable]="true"
      [minDate]="min"
      [restrictedDates]="restricted"
      (selectDate)="selected.push($event)"
      (validationResult)="results.push($event)"
    />
  `,
})
class HostComponent {
  readonly today = day(1, 15);
  readonly min = day(1, 10);
  readonly restricted = [day(1, 16)];
  readonly value = signal<Date | null>(null);
  readonly open = signal(false);
  readonly text = signal(false);
  readonly noAutoFocus = signal(false);
  readonly selected: (Date | null)[] = [];
  readonly results: FuiDatePickerValidationResult[] = [];
}

async function setup(configure: (host: HostComponent) => void = () => {}) {
  const fixture = TestBed.createComponent(HostComponent);
  const host = fixture.componentInstance;
  configure(host);
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector('input')!;
  const toggle = el.querySelector<HTMLButtonElement>('.fui-datepicker__toggle')!;
  const stable = () => fixture.whenStable();
  const key = async (name: string, target: Element = input) => {
    const event = press(target, name);
    await stable();
    return event;
  };
  const type = async (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await stable();
  };
  return { fixture, host, el, input, toggle, key, type, stable };
}

describe('FuiDatePicker', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('既定の整形と解析はローカル日付を扱う', () => {
    expect(defaultFormatDate(day(1, 2))).toBe('Thu Jan 02 2025');
    expect(defaultParseDateFromString('Thu Jan 02 2025')).toEqual(day(1, 2));
    expect(defaultParseDateFromString('2025-01-02')).toEqual(day(1, 2));
    expect(defaultParseDateFromString('2025-02-30')).toBeNull();
    expect(defaultParseDateFromString('abc')).toBeNull();
  });

  it('combobox の ARIA と外観・サイズを持ち、クリックで開閉できる', async () => {
    const { el, input, stable } = await setup();
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-haspopup')).toBe('dialog');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.getAttribute('aria-label')).toBe('Due date');
    expect(input.readOnly).toBe(true);
    expect(el.querySelector('.fui-input--large.fui-input--underline')).not.toBeNull();

    input.click();
    await stable();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(popup()!.getAttribute('role')).toBe('dialog');
    expect(input.getAttribute('aria-controls')).toBe(popup()!.id);
    expect(document.activeElement).toBe(calendarDay('January 15, 2025'));
    input.click();
    await stable();
    expect(popup()).toBeNull();
  });

  it('日を選ぶと値を更新して閉じ、入力欄へフォーカスを戻す', async () => {
    const { host, input, toggle, stable } = await setup();
    toggle.click();
    await stable();
    calendarDay('January 20, 2025').click();
    await stable();
    expect(host.value()).toEqual(day(1, 20));
    expect(input.value).toBe('Mon Jan 20 2025');
    expect(host.selected).toEqual([day(1, 20)]);
    expect(host.open()).toBe(false);
    expect(document.activeElement).toBe(input);
  });

  it('Escape で閉じてフォーカスを戻し、disableAutoFocus では入力欄に残す', async () => {
    const { host, input, key, stable } = await setup((h) => h.noAutoFocus.set(true));
    input.focus();
    await key('ArrowDown');
    expect(popup()).not.toBeNull();
    expect(document.activeElement).toBe(input);
    await key('ArrowDown');
    expect(document.activeElement).toBe(calendarDay('January 15, 2025'));
    const event = await key('Escape', document.activeElement!);
    expect(event.defaultPrevented).toBe(true);
    expect(popup()).toBeNull();
    expect(document.activeElement).toBe(input);
    host.open.set(true);
    await stable();
    await key('Escape');
    expect(popup()).toBeNull();
  });

  it('外側のクリックで閉じ、フォーカスは戻さない', async () => {
    const { input, toggle, stable } = await setup();
    const outside = document.body.appendChild(document.createElement('button'));
    toggle.click();
    await stable();
    outside.focus();
    outside.click();
    await stable();
    expect(popup()).toBeNull();
    expect(document.activeElement).not.toBe(input);
  });

  it('入力したテキストを Enter で解析し、不正・範囲外・空を検証する', async () => {
    const { host, input, type, key } = await setup((h) => h.text.set(true));
    await type('2025-01-21');
    await key('Enter');
    expect(host.value()).toEqual(day(1, 21));
    expect(input.value).toBe('Tue Jan 21 2025');

    await type('nope');
    await key('Enter');
    expect(host.value()).toEqual(day(1, 21));
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(host.results.at(-1)!.error).toBe('invalid-input');

    for (const outOfBounds of ['2025-01-09', '2025-01-16']) {
      await type(outOfBounds);
      await key('Enter');
      expect(host.results.at(-1)!.error).toBe('out-of-bounds');
    }

    await type('');
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await key('Shift');
    expect(host.value()).toBeNull();
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('クリアボタンで値を消し、外部からの値の更新は表示に反映する', async () => {
    const { host, el, input, stable } = await setup((h) => h.value.set(day(2, 3)));
    expect(input.value).toBe('Mon Feb 03 2025');
    el.querySelector<HTMLButtonElement>('.fui-datepicker__clear')!.click();
    await stable();
    expect(host.value()).toBeNull();
    expect(input.value).toBe('');
    expect(el.querySelector('.fui-datepicker__clear')).toBeNull();
    host.value.set(day(3, 4));
    await stable();
    expect(input.value).toBe('Tue Mar 04 2025');
  });

  it('[formField] と <fui-field> の ARIA・状態・reset が同期する', async () => {
    @Component({
      imports: [FormField, FuiDatePicker, FuiField],
      template: `
        <fui-field label="Date" size="small" hint="Any day" [validationMessage]="message()">
          <fui-datepicker [formField]="f.date" allowTextInput [today]="today" />
        </fui-field>
      `,
    })
    class FormHost {
      readonly today = day(1, 15);
      readonly model = signal({ date: null as Date | null, mode: '' });
      readonly f = form(this.model, (p) => {
        required(p.date);
        disabled(p.date, ({ valueOf }) => valueOf(p.mode) === 'disabled');
        readonly(p.date, ({ valueOf }) => valueOf(p.mode) === 'readonly');
      });
      readonly message = () => (this.f.date().touched() && this.f.date().invalid() ? 'Pick' : '');
    }
    const fixture = TestBed.createComponent(FormHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input')!;
    const { model, f } = fixture.componentInstance;

    expect(el.querySelector('label')!.htmlFor).toBe(input.id);
    expect(document.querySelectorAll(`#${input.id}`)).toHaveLength(1);
    expect(el.querySelector('.fui-input--small')).not.toBeNull();
    expect(input.required).toBe(true);
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await fixture.whenStable();
    expect(f.date().touched()).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toContain(
      el.querySelector('.fui-field__validation-message')!.id,
    );

    // Opening the calendar must not make it take over the field's ids.
    input.click();
    await fixture.whenStable();
    expect(popup()!.querySelector(`#${input.id}`)).toBeNull();
    calendarDay('January 20, 2025').click();
    await fixture.whenStable();
    expect(model().date).toEqual(day(1, 20));
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    input.value = 'draft';
    input.dispatchEvent(new Event('input'));
    f().reset();
    await fixture.whenStable();
    expect(input.value).toBe('Mon Jan 20 2025');

    model.set({ date: day(1, 20), mode: 'readonly' });
    await fixture.whenStable();
    input.click();
    await fixture.whenStable();
    expect(popup()).toBeNull();
    expect(input.readOnly).toBe(true);

    model.set({ date: null, mode: 'disabled' });
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });

  it('RTL の dir を overlay に引き継ぐ', async () => {
    @Component({
      imports: [FluentProvider, FuiDatePicker],
      template: `<fui-fluent-provider [theme]="theme" dir="rtl"
        ><fui-datepicker aria-label="Date"
      /></fui-fluent-provider>`,
    })
    class RtlHost {
      readonly theme = webLightTheme;
    }
    const fixture = TestBed.createComponent(RtlHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    (fixture.nativeElement as HTMLElement).querySelector('input')!.click();
    await fixture.whenStable();
    expect(popup()!.closest('.cdk-overlay-pane')!.getAttribute('dir')).toBe('rtl');
  });

  it('SSR 実行時、combobox として描画される', async () => {
    const html = await renderOnServer(HostComponent);
    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-haspopup="dialog"');
  });
});
