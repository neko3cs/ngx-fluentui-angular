import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly, required } from '@angular/forms/signals';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FluentProvider, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { press, renderOnServer } from '../../testing/test-utils';
import { FuiTimePicker } from './timepicker';
import {
  type FuiTimePickerHourCycle,
  type FuiTimeSelectionData,
  defaultFormatDateToTimeString,
  defaultParseTimeStringToDate,
} from './time-utils';

const at = (hours: number, minutes = 0, date = 15) => new Date(2025, 0, date, hours, minutes);
const options = () => Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'));
const texts = () => options().map((o) => o.textContent!.trim());

@Component({
  selector: 'fui-ssr-root',
  imports: [FuiTimePicker],
  template: `
    <fui-timepicker
      aria-label="Start"
      size="small"
      appearance="filled-darker"
      clearable
      [(value)]="value"
      [dateAnchor]="anchor"
      [startHour]="start()"
      [endHour]="end()"
      [increment]="increment()"
      [hourCycle]="cycle()"
      [freeform]="freeform()"
      (timeChange)="changes.push($event)"
    />
  `,
})
class HostComponent {
  readonly anchor = at(0);
  readonly value = signal<Date | null>(null);
  readonly start = signal(9);
  readonly end = signal(12);
  readonly increment = signal(30);
  readonly cycle = signal<FuiTimePickerHourCycle>('h23');
  readonly freeform = signal(false);
  readonly changes: FuiTimeSelectionData[] = [];
}

async function setup(configure: (host: HostComponent) => void = () => {}) {
  const fixture = TestBed.createComponent(HostComponent);
  const host = fixture.componentInstance;
  configure(host);
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector('input')!;
  const stable = () => fixture.whenStable();
  const key = async (name: string) => {
    const event = press(input, name);
    await stable();
    return event;
  };
  const type = async (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await stable();
  };
  const blur = async () => {
    input.dispatchEvent(new Event('blur'));
    await stable();
  };
  const active = () =>
    document
      .getElementById(input.getAttribute('aria-activedescendant') ?? '-')
      ?.textContent!.trim();
  return { fixture, host, el, input, key, type, blur, active, stable };
}

describe('FuiTimePicker', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('hourCycle ごとに整形し、24 時間と 12 時間の表記を解析する', () => {
    const format = (date: Date, hourCycle: FuiTimePickerHourCycle, showSeconds = false) =>
      defaultFormatDateToTimeString(date, { hourCycle, showSeconds });
    expect([format(at(0, 5), 'h11'), format(at(0, 5), 'h12')]).toEqual(['0:05 AM', '12:05 AM']);
    expect([format(at(0, 5), 'h23'), format(at(0, 5), 'h24')]).toEqual(['00:05', '24:05']);
    expect(format(at(13), 'h12', true)).toBe('1:00:00 PM');
    const parse = (text: string) => defaultParseTimeStringToDate(text, at(0));
    expect(parse('13:30')).toEqual(at(13, 30));
    expect(parse('1:30 pm')).toEqual(at(13, 30));
    expect(parse('12:00 AM')).toEqual(at(0));
    expect(parse('24:05')).toEqual(at(0, 5));
    expect([parse('13:00 PM'), parse('10:60'), parse('soon')]).toEqual([null, null, null]);
  });

  it('startHour から endHour の手前まで increment 刻みで候補を作る', async () => {
    const { host, el, input, key, stable } = await setup();
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector('.fui-input--small.fui-input--filled-darker')).not.toBeNull();
    await key('ArrowDown');
    expect(texts()).toEqual(['09:00', '09:30', '10:00', '10:30', '11:00', '11:30']);
    const listbox = document.getElementById(input.getAttribute('aria-controls')!)!;
    expect(listbox.getAttribute('role')).toBe('listbox');
    expect(input.getAttribute('aria-autocomplete')).toBe('list');

    host.start.set(0);
    host.end.set(24);
    await stable();
    expect(texts()).toHaveLength(48);
    expect(texts().at(-1)).toBe('23:30');
    host.start.set(23);
    host.end.set(1);
    host.increment.set(60);
    await stable();
    expect(texts()).toEqual(['23:00', '00:00']);
  });

  it('キーボードで移動し Enter で選択、Escape で閉じる', async () => {
    const { host, input, key, active } = await setup();
    await key('ArrowDown');
    expect(active()).toBe('09:00');
    await key('ArrowDown');
    await key('End');
    expect(active()).toBe('11:30');
    await key('Home');
    await key('ArrowDown');
    expect((await key('Enter')).defaultPrevented).toBe(true);
    expect(host.value()).toEqual(at(9, 30));
    expect(input.value).toBe('09:30');
    expect(host.changes.at(-1)).toEqual({
      selectedTime: at(9, 30),
      selectedTimeText: '09:30',
      errorType: undefined,
    });
    await key('ArrowDown');
    expect(options()[1].getAttribute('aria-selected')).toBe('true');
    expect((await key('Escape')).defaultPrevented).toBe(true);
    expect(options()).toHaveLength(0);
  });

  it('クリックで選択でき、Tab は移動した候補を確定する', async () => {
    const { host, input, key, stable } = await setup();
    input.click();
    await stable();
    options()[2].click();
    await stable();
    expect(host.value()).toEqual(at(10));
    await key('ArrowDown');
    await key('ArrowDown');
    expect((await key('Tab')).defaultPrevented).toBe(false);
    expect(host.value()).toEqual(at(10, 30));
    expect(options()).toHaveLength(0);
  });

  it('freeform でなければ候補にないテキストは破棄する', async () => {
    const { host, input, type, blur, active } = await setup((h) => h.value.set(at(9)));
    await type('11');
    expect(active()).toBe('11:00');
    await type('09:15');
    await blur();
    expect(host.value()).toEqual(at(9));
    expect(input.value).toBe('09:00');
  });

  it('freeform では任意の時刻を受け付け、不正・範囲外を検証する', async () => {
    const { host, input, type, key, blur } = await setup((h) => h.freeform.set(true));
    await type('9:15 AM');
    await key('Enter');
    expect(host.value()).toEqual(at(9, 15));
    expect(input.value).toBe('09:15');

    await type('later');
    await blur();
    expect(host.changes.at(-1)!.errorType).toBe('invalid-input');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(host.value()).toEqual(at(9, 15));

    await type('12:00');
    await blur();
    expect(host.changes.at(-1)!.errorType).toBe('out-of-bounds');
  });

  it('日をまたぐ範囲では翌日の時刻として解析する', async () => {
    const { host, type, key } = await setup((h) => {
      h.start.set(22);
      h.end.set(2);
      h.freeform.set(true);
    });
    await type('00:30');
    await key('Enter');
    expect(host.value()).toEqual(at(0, 30, 16));
  });

  it('クリアボタンで値を消す', async () => {
    const { host, el, input, stable } = await setup((h) => h.value.set(at(10)));
    el.querySelector<HTMLButtonElement>('.fui-timepicker__clear')!.click();
    await stable();
    expect(host.value()).toBeNull();
    expect(input.value).toBe('');
  });

  it('クリア・開閉ボタンのラベルを差し替えられ、開閉ボタンはタブ順に含めない', async () => {
    const fixture = TestBed.createComponent(FuiTimePicker);
    fixture.componentRef.setInput('clearable', true);
    fixture.componentRef.setInput('clearLabel', '時刻を消去');
    fixture.componentRef.setInput('toggleLabel', '時刻を選択');
    fixture.componentRef.setInput('value', at(10));
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.fui-timepicker__clear')!.getAttribute('aria-label')).toBe(
      '時刻を消去',
    );
    const toggle = el.querySelector<HTMLButtonElement>('.fui-timepicker__toggle')!;
    expect([toggle.getAttribute('aria-label'), toggle.tabIndex]).toEqual(['時刻を選択', -1]);
    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(el.querySelector('input'));
  });

  it('[formField] と <fui-field> の ARIA・状態・reset が同期する', async () => {
    @Component({
      imports: [FormField, FuiTimePicker, FuiField],
      template: `
        <fui-field label="Time" size="large" [validationMessage]="message()">
          <fui-timepicker [formField]="f.time" />
        </fui-field>
      `,
    })
    class FormHost {
      readonly model = signal({ time: null as Date | null, mode: '' });
      readonly f = form(this.model, (p) => {
        required(p.time);
        disabled(p.time, ({ valueOf }) => valueOf(p.mode) === 'disabled');
        readonly(p.time, ({ valueOf }) => valueOf(p.mode) === 'readonly');
      });
      readonly message = () => (this.f.time().touched() && this.f.time().invalid() ? 'Pick' : '');
    }
    const fixture = TestBed.createComponent(FormHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input')!;
    const { model, f } = fixture.componentInstance;

    expect(el.querySelector('label')!.htmlFor).toBe(input.id);
    expect(input.getAttribute('aria-required')).toBe('true');
    expect(el.querySelector('.fui-input--large')).not.toBeNull();
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(f.time().touched()).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(
      el.querySelector('.fui-field__validation-message')!.id,
    );

    press(input, 'ArrowDown');
    await fixture.whenStable();
    options()[1].click();
    await fixture.whenStable();
    expect([model().time!.getHours(), model().time!.getMinutes()]).toEqual([0, 30]);
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    input.value = 'draft';
    input.dispatchEvent(new Event('input'));
    f().reset();
    await fixture.whenStable();
    expect(input.value).toBe('00:30');

    model.update((m) => ({ ...m, mode: 'readonly' }));
    await fixture.whenStable();
    expect(input.readOnly).toBe(true);
    press(input, 'ArrowDown');
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('false');

    model.update((m) => ({ ...m, mode: 'disabled' }));
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });

  it('positionChange 時にアクティブな候補へスクロールし min-height は 1px になる', async () => {
    const scrolled: HTMLElement[] = [];
    HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
      scrolled.push(this);
    };
    try {
      const { input, stable } = await setup((h) => h.value.set(at(11)));
      input.click();
      await stable();
      expect(document.querySelector<HTMLElement>('.cdk-overlay-pane')!.style.minHeight).toBe('1px');
      const active = document.querySelector('.fui-timepicker__option--active');
      expect(scrolled.filter((el) => el === active).length).toBeGreaterThanOrEqual(2);
    } finally {
      delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
    }
  });

  it('RTL の dir を overlay に引き継ぐ', async () => {
    @Component({
      imports: [FluentProvider, FuiTimePicker],
      template: `<fui-fluent-provider [theme]="theme" dir="rtl"
        ><fui-timepicker aria-label="Time"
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
    expect(document.querySelector('.cdk-overlay-pane')!.getAttribute('dir')).toBe('rtl');
  });

  it('SSR 実行時、combobox として描画される', async () => {
    expect(await renderOnServer(HostComponent)).toContain('role="combobox"');
  });
});
