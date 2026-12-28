import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { describe, expect, it, vi } from 'vitest';
import {
  FuiOverflow,
  type FuiOverflowAxis,
  type FuiOverflowDirection,
  FuiOverflowDivider,
  FuiOverflowItem,
  FuiOverflowMenu,
} from '../public-api';

function mockSize(el: HTMLElement, width: number, height = 32): void {
  Object.defineProperty(el, 'clientWidth', { configurable: true, get: () => width });
  Object.defineProperty(el, 'offsetWidth', { configurable: true, get: () => width });
  Object.defineProperty(el, 'clientHeight', { configurable: true, get: () => height });
  Object.defineProperty(el, 'offsetHeight', { configurable: true, get: () => height });
}

@Component({
  imports: [FuiOverflow, FuiOverflowItem, FuiOverflowDivider, FuiOverflowMenu],
  template: `
    <div
      #container
      fuiOverflow
      #overflow="fuiOverflow"
      [overflowAxis]="axis()"
      [overflowDirection]="direction()"
      [padding]="padding()"
      [minimumVisible]="minimumVisible()"
    >
      <button
        type="button"
        fuiOverflowItem="a"
        [priority]="priorityA()"
        [pinned]="pinnedA()"
        groupId="g1"
      >
        A
      </button>
      <button type="button" fuiOverflowItem="b" [priority]="priorityB()" groupId="g1">B</button>
      <span fuiOverflowDivider="g1" class="test-divider">|</span>
      <button type="button" fuiOverflowItem="c" [priority]="priorityC()" groupId="g2">C</button>
      <button type="button" fuiOverflowItem="d" [priority]="priorityD()" groupId="g2">D</button>
      <button type="button" fuiOverflowMenu #menu="fuiOverflowMenu" class="overflow-btn">
        +{{ menu.overflowCount() }}
      </button>
    </div>
  `,
})
class OverflowHost {
  readonly overflow = viewChild.required(FuiOverflow);
  readonly axis = signal<FuiOverflowAxis>('horizontal');
  readonly direction = signal<FuiOverflowDirection>('end');
  readonly padding = signal(0);
  readonly minimumVisible = signal(0);
  readonly priorityA = signal(0);
  readonly priorityB = signal(0);
  readonly priorityC = signal(0);
  readonly priorityD = signal(0);
  readonly pinnedA = signal(false);
}

@Component({
  selector: 'app-ssr-overflow',
  imports: [FuiOverflow, FuiOverflowItem, FuiOverflowMenu],
  template: `
    <div fuiOverflow>
      <button type="button" fuiOverflowItem="1">One</button>
      <button type="button" fuiOverflowItem="2">Two</button>
      <button type="button" fuiOverflowMenu>More</button>
    </div>
  `,
})
class SsrOverflowApp {}

describe('FuiOverflow', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(OverflowHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const container = root.querySelector<HTMLElement>('.fui-overflow')!;
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-overflow-item]'));
    const divider = root.querySelector<HTMLElement>('.test-divider')!;
    const menuBtn = root.querySelector<HTMLButtonElement>('.overflow-btn')!;

    // Default geometry: each item 100px, divider 10px, menu 50px
    items.forEach((el) => mockSize(el, 100, 40));
    mockSize(divider, 10, 10);
    mockSize(menuBtn, 50, 40);
    mockSize(container, 500, 300);

    fixture.componentInstance.overflow().update();
    fixture.detectChanges();
    return { fixture, host: fixture.componentInstance, container, items, divider, menuBtn };
  }

  it('コンテナ幅が十分なとき、全項目を表示しオーバーフローメニューを非表示にする', () => {
    const { host, menuBtn } = setup();
    const ov = host.overflow();
    expect(ov.overflowCount()).toBe(0);
    expect(ov.hasOverflow()).toBe(false);
    expect(ov.isItemVisible('a')).toBe(true);
    expect(ov.isItemVisible('d')).toBe(true);
    expect(menuBtn.hidden).toBe(true);
  });

  it('幅が狭まると優先度の低い項目から非表示にし、広がると復元する', () => {
    const { fixture, host, container, items, menuBtn } = setup();
    // Give item 'd' high priority and item 'b' lowest priority
    host.priorityB.set(-2);
    host.priorityC.set(-1);
    host.priorityD.set(5);
    fixture.detectChanges();

    // Container width 270px: total 4*100 + 10 = 410 > 270; with menu (50px), 2 items (200+10+50=260) fit
    mockSize(container, 270);
    host.overflow().update();
    fixture.detectChanges();

    const ov = host.overflow();
    expect(ov.overflowCount()).toBe(2);
    expect(ov.isItemVisible('b')).toBe(false);
    expect(ov.isItemVisible('c')).toBe(false);
    expect(ov.isItemVisible('a')).toBe(true);
    expect(ov.isItemVisible('d')).toBe(true);
    expect(items[1].hasAttribute('data-overflowing')).toBe(true);
    expect(menuBtn.hidden).toBe(false);
    expect(menuBtn.textContent?.trim()).toBe('+2');

    // Grow container back to 500px -> all items restored
    mockSize(container, 500);
    host.overflow().update();
    fixture.detectChanges();
    expect(ov.overflowCount()).toBe(0);
    expect(ov.isItemVisible('b')).toBe(true);
    expect(menuBtn.hidden).toBe(true);
  });

  it('pinned・overflowDirection="start"・minimumVisible に従い、空グループの区切り線を非表示にする', () => {
    const { fixture, host, container, divider } = setup();
    host.direction.set('start');
    host.pinnedA.set(true);
    host.minimumVisible.set(2);
    fixture.detectChanges();

    // Shrink to 160px: pinned 'a' never overflows; 'b' overflows first (start direction),
    // then 'c' overflows; 'd' stays because minimumVisible=2 (a + d)
    mockSize(container, 160);
    host.overflow().update();
    fixture.detectChanges();

    const ov = host.overflow();
    expect(ov.isItemVisible('a')).toBe(true);
    expect(ov.isItemVisible('b')).toBe(false);
    expect(ov.isItemVisible('c')).toBe(false);
    expect(ov.isItemVisible('d')).toBe(true);
    expect(ov.isGroupVisible('g1')).toBe('overflow');
    expect(divider.hasAttribute('data-overflowing')).toBe(false);

    // Unpin 'a' and lower minimumVisible to 1 -> both 'a' and 'b' overflow -> g1 becomes 'hidden' and divider hides
    host.pinnedA.set(false);
    host.minimumVisible.set(1);
    fixture.detectChanges();
    host.overflow().update();
    fixture.detectChanges();

    expect(ov.isGroupVisible('g1')).toBe('hidden');
    expect(divider.hasAttribute('data-overflowing')).toBe(true);
  });

  it('垂直方向の overflowAxis をサポートする', () => {
    const { fixture, host, container } = setup();
    host.axis.set('vertical');
    fixture.detectChanges();

    // 4 items * 40px + 10px divider = 170px; container height 130px -> 2 items fit + 40px menu = 130px
    mockSize(container, 500, 130);
    host.overflow().update();
    fixture.detectChanges();

    expect(host.overflow().overflowCount()).toBe(2);
    expect(host.overflow().isItemVisible('a')).toBe(true);
    expect(host.overflow().isItemVisible('b')).toBe(true);
    expect(host.overflow().isItemVisible('c')).toBe(false);
    expect(host.overflow().isItemVisible('d')).toBe(false);
  });

  it('動的 @for でアイテムや区切り線を増減しても NG0950 なくオーバーフロー状態が更新される', async () => {
    @Component({
      imports: [FuiOverflow, FuiOverflowItem, FuiOverflowDivider, FuiOverflowMenu],
      template: `
        <div fuiOverflow #overflow="fuiOverflow" [padding]="0">
          @for (group of groups(); track group.id; let last = $last) {
            @for (item of group.items; track item) {
              <button type="button" [fuiOverflowItem]="item" [groupId]="group.id">
                {{ item }}
              </button>
            }
            @if (!last) {
              <span [fuiOverflowDivider]="group.id" class="dynamic-divider">|</span>
            }
          }
          <button type="button" fuiOverflowMenu class="dynamic-overflow-btn">More</button>
        </div>
      `,
    })
    class DynamicOverflowHost {
      readonly overflow = viewChild.required(FuiOverflow);
      readonly groups = signal<readonly { id: string; items: readonly string[] }[]>([]);
    }

    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(DynamicOverflowHost);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const container = root.querySelector<HTMLElement>('.fui-overflow')!;
    const menuBtn = root.querySelector<HTMLButtonElement>('.dynamic-overflow-btn')!;
    mockSize(container, 260, 40);
    mockSize(menuBtn, 50, 40);

    // 動的にグループ・アイテム・区切り線を追加
    fixture.componentInstance.groups.set([
      { id: 'g1', items: ['a', 'b'] },
      { id: 'g2', items: ['c', 'd'] },
    ]);
    await fixture.whenStable();

    root.querySelectorAll<HTMLElement>('[data-overflow-item]').forEach((el) => mockSize(el, 100));
    root.querySelectorAll<HTMLElement>('.dynamic-divider').forEach((el) => mockSize(el, 10, 10));

    const ov = fixture.componentInstance.overflow();
    ov.update();
    await fixture.whenStable();

    // 260px: menu(50) + divider(10) + 2 items(200) = 260px -> a, b が表示され c, d がオーバーフロー
    expect(ov.overflowCount()).toBe(2);
    expect(ov.isItemVisible('a')).toBe(true);
    expect(ov.isItemVisible('b')).toBe(true);
    expect(ov.isItemVisible('c')).toBe(false);
    expect(ov.isItemVisible('d')).toBe(false);
    expect(ov.isGroupVisible('g1')).toBe('visible');
    expect(ov.isGroupVisible('g2')).toBe('hidden');

    // 動的に削減して全項目が収まる状態にする
    fixture.componentInstance.groups.set([{ id: 'g1', items: ['a', 'e'] }]);
    await fixture.whenStable();

    root.querySelectorAll<HTMLElement>('[data-overflow-item]').forEach((el) => mockSize(el, 100));
    ov.update();
    await fixture.whenStable();

    expect(ov.overflowCount()).toBe(0);
    expect(ov.isItemVisible('a')).toBe(true);
    expect(ov.isItemVisible('e')).toBe(true);
    expect(menuBtn.hidden).toBe(true);
  });

  it('破棄後にスケジュール済みの microtask が update() を実行しない', async () => {
    const { fixture, host } = setup();
    const ov = host.overflow();

    // Flush any pending microtask from initial setup before spying
    await Promise.resolve();

    const updateSpy = vi.spyOn(ov, 'update');

    // Queue a microtask via unregisterItem and immediately destroy before it flushes
    ov.unregisterItem('a');
    fixture.destroy();
    await Promise.resolve();

    expect(updateSpy).not.toHaveBeenCalled();
  });

  it('SSR 環境で全項目を表示したままエラーなくレンダリングする', async () => {
    const html = await renderApplication(
      (context) =>
        bootstrapApplication(
          SsrOverflowApp,
          { providers: [provideZonelessChangeDetection(), provideServerRendering()] },
          context,
        ),
      { document: '<app-ssr-overflow></app-ssr-overflow>' },
    );

    expect(html).toContain('fui-overflow');
    expect(html).toContain('One');
    expect(html).toContain('Two');
    expect(html).not.toContain('data-overflowing');
  });
});
