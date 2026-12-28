import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly, required } from '@angular/forms/signals';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FluentProvider, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { press, renderOnServer } from '../../testing/test-utils';
import {
  FuiCalendar,
  type FuiCalendarAnimationDirection,
  type FuiCalendarGetMarkedDays,
} from './calendar';
import type { FuiCalendarSelectDateEvent } from './calendar-strings';
import {
  type FuiDateRangeType,
  addMonths,
  compareDates,
  getDateRangeArray,
  getWeekNumber,
  isDateInBounds,
  isDateRestricted,
} from './date-utils';

const day = (month: number, date: number, year = 2025) => new Date(year, month - 1, date);

@Component({
  selector: 'fui-ssr-root',
  imports: [FuiCalendar],
  template: `
    <fui-calendar
      aria-label="Schedule"
      [(value)]="value"
      [(range)]="range"
      [today]="today"
      [dateRangeType]="type()"
      [minDate]="min()"
      [maxDate]="max()"
      [restrictedDates]="restricted()"
      [showWeekNumbers]="weekNumbers()"
      [showSixWeeksByDefault]="sixWeeks()"
      [showMonthPickerAsOverlay]="overlay()"
      [isDayPickerVisible]="dayPicker()"
      [highlightSelectedMonth]="highlightSelectedMonth()"
      [getMarkedDays]="markedDays()"
      [animationDirection]="animationDirection()"
      (selectDate)="events.push($event)"
      (dismiss)="dismissed = dismissed + 1"
    />
  `,
})
class HostComponent {
  readonly today = day(1, 15);
  readonly value = signal<Date | null>(null);
  readonly range = signal<readonly Date[]>([]);
  readonly type = signal<FuiDateRangeType>('day');
  readonly min = signal<Date | null>(null);
  readonly max = signal<Date | null>(null);
  readonly restricted = signal<readonly Date[]>([]);
  readonly weekNumbers = signal(false);
  readonly sixWeeks = signal(false);
  readonly overlay = signal(false);
  readonly dayPicker = signal(true);
  readonly highlightSelectedMonth = signal(false);
  readonly markedDays = signal<FuiCalendarGetMarkedDays | null>(null);
  readonly animationDirection = signal<FuiCalendarAnimationDirection>('vertical');
  readonly events: FuiCalendarSelectDateEvent[] = [];
  dismissed = 0;
}

async function setup(configure: (host: HostComponent) => void = () => {}) {
  const fixture = TestBed.createComponent(HostComponent);
  const host = fixture.componentInstance;
  configure(host);
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const dayButton = (label: string) =>
    el.querySelector<HTMLButtonElement>(`.fui-calendar__day[aria-label="${label}"]`)!;
  const activeDay = () =>
    el.querySelector('.fui-calendar__day[tabindex="0"]')?.getAttribute('aria-label');
  const click = async (target: HTMLElement | string) => {
    (typeof target === 'string' ? el.querySelector<HTMLElement>(target)! : target).click();
    await fixture.whenStable();
  };
  const key = async (name: string, init: KeyboardEventInit = {}) => {
    const event = press(document.activeElement!, name, init);
    await fixture.whenStable();
    return event;
  };
  const focusGrid = async () => {
    el.querySelector<HTMLElement>('.fui-calendar__day[tabindex="0"]')!.focus();
    await fixture.whenStable();
  };
  return { fixture, host, el, dayButton, activeDay, click, key, focusGrid };
}

describe('date utilities', () => {
  it('月末の加算は対象月の末日に丸める', () => {
    expect(compareDates(addMonths(day(1, 31), 1), day(2, 28))).toBe(true);
  });

  it('選択単位ごとの日付の範囲を返す', () => {
    expect(getDateRangeArray(day(1, 15), 'week', 1).map((d) => d.getDate())).toEqual([
      13, 14, 15, 16, 17, 18, 19,
    ]);
    expect(getDateRangeArray(day(1, 15), 'work-week', 0).map((d) => d.getDate())).toEqual([
      13, 14, 15, 16, 17,
    ]);
    expect(getDateRangeArray(day(2, 3), 'month', 0)).toHaveLength(28);
  });

  it('境界と制限日を日単位で判定し、1月1日を含む週を第1週とする', () => {
    expect(isDateInBounds(new Date(2025, 0, 1, 23), null, day(1, 1))).toBe(true);
    expect(isDateInBounds(day(1, 2), null, day(1, 1))).toBe(false);
    expect(isDateRestricted(new Date(2025, 0, 1, 12), [day(1, 1)])).toBe(true);
    expect(getWeekNumber(day(1, 1), 0)).toBe(1);
    expect(getWeekNumber(day(1, 5), 0)).toBe(2);
  });
});

describe('FuiCalendar', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('日グリッドと月ピッカーを ARIA 属性付きで並べて描画する', async () => {
    const { el, dayButton, activeDay } = await setup();
    expect(el.querySelectorAll('[role="grid"]')).toHaveLength(2);
    expect(el.querySelector('.fui-calendar__day-pane .fui-calendar__title')!.textContent).toContain(
      'January 2025',
    );
    expect(el.querySelectorAll('.fui-calendar__option')).toHaveLength(12);
    expect(dayButton('January 15, 2025').getAttribute('aria-current')).toBe('date');
    expect(activeDay()).toBe('January 15, 2025');
    expect(el.querySelectorAll('.fui-calendar__day[tabindex="0"]')).toHaveLength(1);
    expect(el.querySelector('.fui-calendar__root')!.getAttribute('aria-label')).toBe('Schedule');
    expect(el.querySelector('fui-calendar')!.hasAttribute('aria-label')).toBe(false);
  });

  it('日を選ぶと value・range・selectDate が更新される', async () => {
    const { host, dayButton, click } = await setup();
    await click(dayButton('January 20, 2025'));
    expect(host.value()).toEqual(day(1, 20));
    expect(host.range()).toEqual([day(1, 20)]);
    expect(host.events).toEqual([{ date: day(1, 20), selectedDateRange: [day(1, 20)] }]);
    expect(dayButton('January 20, 2025').parentElement!.getAttribute('aria-selected')).toBe('true');
  });

  it('月外の日を選ぶと表示月が切り替わりフォーカスが残る', async () => {
    const { host, dayButton, click } = await setup();
    await click(dayButton('February 1, 2025'));
    expect(host.value()).toEqual(day(2, 1));
    expect(document.activeElement).toBe(dayButton('February 1, 2025'));
  });

  it('dateRangeType が week のとき週全体を選択して強調する', async () => {
    const { host, el, dayButton, click } = await setup((h) => h.type.set('work-week'));
    await click(dayButton('January 15, 2025'));
    expect(host.range()).toHaveLength(5);
    expect(el.querySelectorAll('.fui-calendar__cell--selected')).toHaveLength(5);
    expect(el.querySelector('.fui-calendar__cell--range-start')!.textContent).toContain('13');
    expect(el.querySelector('.fui-calendar__days')!.getAttribute('aria-multiselectable')).toBe(
      'true',
    );
  });

  it('範囲外と制限日は選択できず、矢印キーは制限日を飛ばす', async () => {
    const { host, dayButton, click, key, focusGrid, activeDay } = await setup((h) => {
      h.min.set(day(1, 10));
      h.max.set(day(1, 20));
      h.restricted.set([day(1, 16)]);
    });
    await click(dayButton('January 16, 2025'));
    await click(dayButton('January 9, 2025'));
    expect(host.value()).toBeNull();
    expect(dayButton('January 16, 2025').getAttribute('aria-disabled')).toBe('true');
    await focusGrid();
    await key('ArrowRight');
    expect(activeDay()).toBe('January 17, 2025');
    await key('PageDown');
    expect(activeDay()).toBe('January 20, 2025');
    await key('PageUp');
    expect(activeDay()).toBe('January 10, 2025');
  });

  it('矢印・Home/End・PageUp/PageDown でフォーカスを移動し、Escape で dismiss する', async () => {
    const { host, key, focusGrid, activeDay } = await setup();
    await focusGrid();
    expect((await key('ArrowRight')).defaultPrevented).toBe(true);
    expect(activeDay()).toBe('January 16, 2025');
    await key('ArrowDown');
    expect(activeDay()).toBe('January 23, 2025');
    await key('Home');
    expect(activeDay()).toBe('January 19, 2025');
    await key('End');
    expect(activeDay()).toBe('January 25, 2025');
    await key('PageDown');
    expect(activeDay()).toBe('February 25, 2025');
    await key('PageUp', { shiftKey: true });
    expect(activeDay()).toBe('February 25, 2024');
    expect(document.activeElement!.getAttribute('aria-label')).toBe('February 25, 2024');
    await key('Escape');
    expect(host.dismissed).toBe(1);
  });

  it('前後の月ボタンと今日へ移動ボタンで表示月を切り替える', async () => {
    const { el, click, activeDay } = await setup();
    await click('.fui-calendar__day-pane .fui-calendar__next');
    expect(activeDay()).toBe('February 15, 2025');
    await click('.fui-calendar__today');
    expect(activeDay()).toBe('January 15, 2025');
    expect(el.querySelector('.fui-calendar__today')!.textContent!.trim()).toBe('Go to today');
  });

  it('月ピッカーと年ピッカーで表示月を切り替える', async () => {
    const { el, click, activeDay } = await setup();
    await click('.fui-calendar__month-pane .fui-calendar__title');
    expect(el.querySelector('.fui-calendar__option')!.textContent!.trim()).toBe('2016');
    await click('.fui-calendar__option[aria-label="2027"]');
    await click('.fui-calendar__option[aria-label="March 2027"]');
    expect(activeDay()).toBe('March 15, 2027');
  });

  it('月ピッカーのキーボード操作でグリッド内を移動する', async () => {
    const { fixture, el, key } = await setup();
    el.querySelector<HTMLElement>('.fui-calendar__option[tabindex="0"]')!.focus();
    await fixture.whenStable();
    await key('ArrowDown');
    expect(document.activeElement!.getAttribute('aria-label')).toBe('May 2025');
    await key('PageDown');
    expect(document.activeElement!.getAttribute('aria-label')).toBe('May 2026');
  });

  it('オーバーレイ表示では見出しで月ピッカーを開き、Escape で日グリッドへ戻る', async () => {
    const { host, el, click, key } = await setup((h) => h.overlay.set(true));
    expect(el.querySelector('.fui-calendar__month-pane')).toBeNull();
    await click('.fui-calendar__day-pane .fui-calendar__title');
    expect(el.querySelector('.fui-calendar__day-pane')).toBeNull();
    expect(document.activeElement!.getAttribute('aria-label')).toBe('January 2025');
    await key('Escape');
    expect(el.querySelector('.fui-calendar__day-pane')).not.toBeNull();
    expect(host.dismissed).toBe(0);
  });

  it('日ピッカー非表示のときは月の選択で値が決まる', async () => {
    const { host, click } = await setup((h) => h.dayPicker.set(false));
    await click('.fui-calendar__option[aria-label="March 2025"]');
    expect(host.value()).toEqual(day(3, 15));
  });

  it('週番号と 6 週表示に対応する', async () => {
    const { el } = await setup((h) => {
      h.weekNumbers.set(true);
      h.sixWeeks.set(true);
    });
    expect(el.querySelectorAll('tbody tr')).toHaveLength(6);
    expect(el.querySelector('.fui-calendar__week-number')!.getAttribute('aria-label')).toBe(
      'Week number 1',
    );
  });

  it('getMarkedDays で返された日付にマーカーを描画し、表示月変更時に再計算する', async () => {
    const calls: [Date, Date][] = [];
    const { dayButton, click } = await setup((h) => {
      h.markedDays.set((start, end) => {
        calls.push([start, end]);
        return [day(1, 15), day(1, 20), day(2, 10)];
      });
    });

    expect(calls.length).toBeGreaterThanOrEqual(1);
    const [firstStart, firstEnd] = calls[0];
    expect(compareDates(firstStart, day(12, 29, 2024))).toBe(true);
    expect(compareDates(firstEnd, day(2, 1, 2025))).toBe(true);
    expect(dayButton('January 15, 2025').querySelector('.fui-calendar__day-marker')).not.toBeNull();
    expect(dayButton('January 20, 2025').querySelector('.fui-calendar__day-marker')).not.toBeNull();
    expect(dayButton('January 21, 2025').querySelector('.fui-calendar__day-marker')).toBeNull();

    await click('.fui-calendar__day-pane .fui-calendar__next');
    expect(
      dayButton('February 10, 2025').querySelector('.fui-calendar__day-marker'),
    ).not.toBeNull();
  });

  it('月・年移動時に方向と animationDirection に応じたアニメーションクラスを切り替える', async () => {
    const { host, el, click, fixture } = await setup();
    const tbody = el.querySelector<HTMLElement>('.fui-calendar__days tbody')!;
    const picker = el.querySelector<HTMLElement>('.fui-calendar__picker')!;

    // No animation on initial render.
    expect(tbody.className).not.toMatch(/fui-calendar__grid--(forward|backward|anim-[ab])/);
    expect(picker.className).not.toMatch(/fui-calendar__grid--(forward|backward|anim-[ab])/);

    await click('.fui-calendar__day-pane .fui-calendar__next');
    expect(tbody.classList).toContain('fui-calendar__grid--forward');
    expect(tbody.classList).toContain('fui-calendar__grid--anim-a');

    await click('.fui-calendar__day-pane .fui-calendar__next');
    expect(tbody.classList).toContain('fui-calendar__grid--forward');
    expect(tbody.classList).toContain('fui-calendar__grid--anim-b');

    await click('.fui-calendar__day-pane .fui-calendar__previous');
    expect(tbody.classList).toContain('fui-calendar__grid--backward');
    expect(tbody.classList).toContain('fui-calendar__grid--anim-a');

    host.animationDirection.set('horizontal');
    await fixture.whenStable();
    expect(tbody.classList).toContain('fui-calendar__grid--horizontal');

    await click('.fui-calendar__month-pane .fui-calendar__next');
    expect(picker.classList).toContain('fui-calendar__grid--forward');
    expect(picker.classList).toContain('fui-calendar__grid--horizontal');
    expect(picker.classList).toContain('fui-calendar__grid--anim-a');
  });

  it('RTL では左右矢印の向きが反転する', async () => {
    @Component({
      imports: [FluentProvider, FuiCalendar],
      template: `<fui-fluent-provider [theme]="theme" dir="rtl"
        ><fui-calendar [today]="today"
      /></fui-fluent-provider>`,
    })
    class RtlHost {
      readonly theme = webLightTheme;
      readonly today = day(1, 15);
    }
    const fixture = TestBed.createComponent(RtlHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const active = () => el.querySelector<HTMLElement>('.fui-calendar__day[tabindex="0"]')!;
    press(active(), 'ArrowRight');
    await fixture.whenStable();
    expect(active().getAttribute('aria-label')).toBe('January 14, 2025');
  });

  it('[formField] と <fui-field> で値・状態・エラー表示が同期する', async () => {
    @Component({
      imports: [FormField, FuiCalendar, FuiField],
      template: `
        <fui-field label="Date" [validationMessage]="message()">
          <fui-calendar [formField]="f.date" [today]="today" />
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
    const root = el.querySelector<HTMLElement>('.fui-calendar__root')!;
    const { model, f } = fixture.componentInstance;
    const button = () =>
      el.querySelector<HTMLButtonElement>('.fui-calendar__day[aria-label="January 20, 2025"]')!;

    expect(root.getAttribute('aria-labelledby')).toBe(el.querySelector('label')!.id);
    button().focus();
    button().blur();
    await fixture.whenStable();
    expect(f.date().touched()).toBe(true);
    expect(root.getAttribute('aria-invalid')).toBe('true');
    expect(root.getAttribute('aria-describedby')).toBe(
      el.querySelector('.fui-field__validation-message')!.id,
    );

    button().click();
    await fixture.whenStable();
    expect(model().date).toEqual(day(1, 20));
    expect(root.hasAttribute('aria-invalid')).toBe(false);

    model.set({ date: day(1, 22), mode: 'readonly' });
    await fixture.whenStable();
    expect(el.querySelector('.fui-calendar__cell--selected')!.textContent).toContain('22');
    button().click();
    await fixture.whenStable();
    expect(model().date).toEqual(day(1, 22));

    model.set({ date: null, mode: 'disabled' });
    await fixture.whenStable();
    expect(button().disabled).toBe(true);
    expect(el.querySelector('.fui-calendar__cell--selected')).toBeNull();
  });

  it('移動でフォーカス中の日が差し替わる間は touch を発火しない', async () => {
    let touched = 0;
    const fixture = TestBed.createComponent(FuiCalendar);
    fixture.componentInstance.touch.subscribe(() => touched++);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const active = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '.fui-calendar__day[tabindex="0"]',
    )!;
    active.focus();
    active.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await fixture.whenStable();
    expect(touched).toBe(0);
    active.blur();
    await fixture.whenStable();
    expect(touched).toBe(1);
  });

  it('当日と同じ年月を表示中は Go to today を無効化し、別月へ移動すると有効化する', async () => {
    const { el, click } = await setup();
    const todayBtn = el.querySelector<HTMLButtonElement>('.fui-calendar__today')!;
    expect(todayBtn.disabled).toBe(true);

    await click('.fui-calendar__day-pane .fui-calendar__next');
    expect(todayBtn.disabled).toBe(false);

    await click('.fui-calendar__today');
    expect(todayBtn.disabled).toBe(true);
  });

  it('highlightSelectedMonth が false の既定時は月ピッカーに選択枠を付けず、true で付与する', async () => {
    const { el, host, fixture } = await setup((h) => h.value.set(day(1, 15)));
    expect(el.querySelector('.fui-calendar__option--selected')).toBeNull();

    host.highlightSelectedMonth.set(true);
    await fixture.whenStable();
    expect(el.querySelector('.fui-calendar__option--selected')?.textContent?.trim()).toBe('Jan');
  });

  it('SSR 実行時、エラーなく描画される', async () => {
    expect(await renderOnServer(HostComponent)).toContain('role="grid"');
  });
});
