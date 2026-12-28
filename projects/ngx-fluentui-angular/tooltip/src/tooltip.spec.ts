import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FuiPopover,
  FuiPopoverSurface,
  FuiPopoverTrigger,
} from '@neko3cs/ngx-fluentui-angular/popover';
import { FluentProvider, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { press, renderOnServer } from '../../testing/test-utils';
import { FuiTooltip, type FuiTooltipRelationship } from './tooltip';

const surfaces = () => [...document.querySelectorAll<HTMLElement>('.fui-tooltip')];
const texts = () => surfaces().map((surface) => surface.textContent!.trim());

describe('FuiTooltip', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FluentProvider, FuiTooltip],
    template: `
      <fui-fluent-provider [theme]="theme" dir="rtl">
        <button
          id="first"
          type="button"
          aria-label="Own"
          [fuiTooltip]="text()"
          [fuiTooltipRelationship]="relationship()"
          fuiTooltipAppearance="inverted"
          fuiTooltipWithArrow
        ></button>
        <button
          id="second"
          type="button"
          fuiTooltip="Second"
          fuiTooltipRelationship="label"
        ></button>
        <button
          id="rich"
          type="button"
          aria-describedby="help"
          [fuiTooltip]="rich"
          fuiTooltipRelationship="description"
        ></button>
      </fui-fluent-provider>
      <ng-template #rich><b>Rich</b></ng-template>
    `,
  })
  class HostComponent {
    readonly theme = webDarkTheme;
    readonly text = signal('First');
    readonly relationship = signal<FuiTooltipRelationship>('label');
  }

  async function setup() {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const wait = (ms: number) => {
      vi.advanceTimersByTime(ms);
      fixture.detectChanges();
    };
    const button = (id: string) => document.getElementById(id)!;
    const pointer = (el: Element, type: 'enter' | 'leave') =>
      el.dispatchEvent(new MouseEvent(`pointer${type}`));
    return { fixture, host: fixture.componentInstance, wait, button, pointer };
  }

  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  it('ホバー後の遅延で表示され、ツールチップ上にホバーしている間は開いたままになる', async () => {
    const { wait, button, pointer } = await setup();
    const first = button('first');
    pointer(first, 'enter');
    wait(249);
    expect(texts()).toEqual([]);
    wait(1);
    expect(texts()).toEqual(['First']);
    const [surface] = surfaces();
    expect(surface.getAttribute('role')).toBe('tooltip');
    expect(surface.classList).toContain('fui-tooltip--inverted');
    expect(surface.querySelector('.fui-arrow')).not.toBeNull();

    pointer(first, 'leave');
    wait(200);
    pointer(surface, 'enter');
    wait(1000);
    expect(texts()).toEqual(['First']);
    pointer(surface, 'leave');
    wait(250);
    expect(texts()).toEqual([]);
  });

  it('遅延時間前にポインターが離れた場合は表示されない', async () => {
    const { wait, button, pointer } = await setup();
    pointer(button('first'), 'enter');
    wait(100);
    pointer(button('first'), 'leave');
    wait(1000);
    expect(texts()).toEqual([]);
  });

  it('プログラムによるフォーカスでは表示されない', async () => {
    const { wait, button } = await setup();
    button('first').focus();
    wait(500);
    expect(texts()).toEqual([]);
  });
  it('フォーカス時に表示され、他の表示中ツールチップを即座に置き換える', async () => {
    const { wait, button, pointer } = await setup();
    press(button('first'), 'Tab');
    button('first').focus();
    wait(250);
    expect(texts()).toEqual(['First']);

    pointer(button('second'), 'enter');
    wait(0);
    expect(texts()).toEqual(['Second']);

    pointer(button('second'), 'leave');
    wait(250);
    press(button('second'), 'Tab');
    button('second').focus();
    wait(250);
    button('second').blur();
    expect(texts()).toEqual([]);
  });

  it('Escape キーで閉じ、他のハンドラーへイベントを伝播させない', async () => {
    const { wait, button } = await setup();
    const keydown = vi.fn();
    press(button('first'), 'Tab');
    document.body.addEventListener('keydown', keydown);
    button('first').focus();
    wait(250);
    expect(press(button('first'), 'Escape').defaultPrevented).toBe(true);
    expect(texts()).toEqual([]);
    expect(keydown).not.toHaveBeenCalled();
    press(button('first'), 'Escape');
    expect(keydown).toHaveBeenCalledTimes(1);
    document.body.removeEventListener('keydown', keydown);
  });

  it('relationship 設定に応じて適切な ARIA 属性でテキストを公開する', async () => {
    const { fixture, host, button } = await setup();
    const first = button('first');
    expect(first.getAttribute('aria-label')).toBe('First');
    host.text.set('Changed');
    fixture.detectChanges();
    expect(first.getAttribute('aria-label')).toBe('Changed');

    host.relationship.set('description');
    fixture.detectChanges();
    expect(first.getAttribute('aria-label')).toBe('Own');
    expect(document.getElementById(first.getAttribute('aria-describedby')!)!.textContent).toBe(
      'Changed',
    );

    host.relationship.set('inaccessible');
    fixture.detectChanges();
    expect(first.getAttribute('aria-label')).toBe('Own');
    expect(first.getAttribute('aria-describedby') || null).toBeNull();
  });

  it('表示中にテンプレートを参照し、既存の aria-describedby の記述を保持する', async () => {
    const { wait, button } = await setup();
    const rich = button('rich');
    expect(rich.getAttribute('aria-describedby')).toBe('help');
    press(rich, 'Tab');
    rich.focus();
    wait(250);
    expect(surfaces()[0].querySelector('b')!.textContent).toBe('Rich');
    expect(rich.getAttribute('aria-describedby')).toBe(`help ${surfaces()[0].id}`);
    rich.blur();
    wait(0);
    expect(rich.getAttribute('aria-describedby')).toBe('help');
  });

  it('テキスト削除またはトリガー破棄時にツールチップを非表示にする', async () => {
    const { fixture, host, wait, button } = await setup();
    press(button('first'), 'Tab');
    button('first').focus();
    wait(250);
    host.text.set('');
    fixture.detectChanges();
    expect(texts()).toEqual([]);

    press(button('second'), 'Tab');
    button('second').focus();
    wait(250);
    expect(texts()).toEqual(['Second']);
    fixture.destroy();
    expect(texts()).toEqual([]);
  });

  it('ツールチップをクリックしても包含する popover を閉じない', async () => {
    @Component({
      imports: [FuiPopover, FuiPopoverSurface, FuiPopoverTrigger, FuiTooltip],
      template: `
        <fui-popover [(open)]="open">
          <button type="button" fuiPopoverTrigger>Open</button>
          <ng-template fuiPopoverSurface>
            <button
              type="button"
              fuiTooltip="Help"
              fuiTooltipRelationship="description"
              #tooltip="fuiTooltip"
              (click)="tooltip.show()"
            ></button>
          </ng-template>
        </fui-popover>
      `,
    })
    class PopoverHost {
      readonly open = signal(true);
    }
    const fixture = TestBed.createComponent(PopoverHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    document.querySelector<HTMLElement>('.fui-popover-surface button')!.click();
    await fixture.whenStable();
    surfaces()[0].click();
    expect(fixture.componentInstance.open()).toBe(true);
    document.body.click();
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('サブツリーの theme と dir を伝播する', async () => {
    const { fixture, wait, button } = await setup();
    press(button('first'), 'Tab');
    button('first').focus();
    wait(250);
    const pane = surfaces()[0].closest('.cdk-overlay-pane')!;
    const scope = (fixture.nativeElement as HTMLElement)
      .querySelector('fui-fluent-provider')!
      .getAttribute('data-fui-theme-scope');
    expect(scope).toBeTruthy();
    expect(pane.getAttribute('data-fui-theme-scope')).toBe(scope);
    expect(pane.getAttribute('dir')).toBe('rtl');
  });

  it('fuiTooltipVisible による外部制御と双方向バインディングに対応する', async () => {
    @Component({
      imports: [FuiTooltip],
      template: `
        <button
          id="ctrl"
          type="button"
          fuiTooltip="Controlled"
          fuiTooltipRelationship="label"
          [(fuiTooltipVisible)]="visible"
        ></button>
      `,
    })
    class ControlledHost {
      readonly visible = signal(true);
    }

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const fixture = TestBed.createComponent(ControlledHost);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    expect(texts()).toEqual(['Controlled']);

    fixture.componentInstance.visible.set(false);
    fixture.detectChanges();
    expect(texts()).toEqual([]);

    const btn = document.getElementById('ctrl')!;
    btn.dispatchEvent(new MouseEvent('pointerenter'));
    vi.advanceTimersByTime(250);
    fixture.detectChanges();
    expect(texts()).toEqual(['Controlled']);
    expect(fixture.componentInstance.visible()).toBe(true);

    press(btn, 'Escape');
    fixture.detectChanges();
    expect(texts()).toEqual([]);
    expect(fixture.componentInstance.visible()).toBe(false);
  });

  it('SSR 環境でラベル属性をレンダリングする', async () => {
    expect(await renderOnServer(HostComponent)).toContain('aria-label="Second"');
  });
});
