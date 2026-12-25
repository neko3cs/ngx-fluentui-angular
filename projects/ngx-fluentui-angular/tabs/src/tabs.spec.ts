import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FluentProvider } from '@neko3cs/ngx-fluentui-angular/theme';
import { press, renderOnServer } from '../../testing/test-utils';
import { FuiTab, FuiTabIcon, FuiTabList, type FuiTabListAppearance } from './tabs';

describe('FuiTabList', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FluentProvider, FuiTab, FuiTabIcon, FuiTabList],
    template: `
      <fui-fluent-provider [dir]="dir()">
        <fui-tab-list
          aria-label="Views"
          [appearance]="appearance()"
          size="small"
          [vertical]="vertical()"
          [disabled]="disabled()"
          [selectTabOnFocus]="onFocus()"
          [(selectedValue)]="value"
        >
          <button fuiTab value="a"><i fuiTabIcon></i>First</button>
          <button fuiTab value="b" disabled>Second</button>
          @for (item of extra(); track item) {
            <button fuiTab [value]="item">{{ item }}</button>
          }
        </fui-tab-list>
      </fui-fluent-provider>
    `,
  })
  class HostComponent {
    readonly dir = signal<'ltr' | 'rtl'>('ltr');
    readonly appearance = signal<FuiTabListAppearance>('subtle');
    readonly vertical = signal(false);
    readonly disabled = signal(false);
    readonly onFocus = signal(false);
    readonly value = signal<string | undefined>(undefined);
    readonly extra = signal(['c', 'd']);
  }

  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const list = (fixture.nativeElement as HTMLElement).querySelector('fui-tab-list')!;
    const tabs = () => [...list.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const attributes = (name: string) => tabs().map((tab) => tab.getAttribute(name));
    return { fixture, host: fixture.componentInstance, list, tabs, attributes };
  }

  it('exposes tab semantics and selects by click', async () => {
    const { fixture, host, list, tabs, attributes } = await setup();
    expect(list.getAttribute('role')).toBe('tablist');
    expect(list.getAttribute('aria-orientation')).toBe('horizontal');
    expect(list.className).toContain('fui-tab-list--small');
    expect(list.className).toContain('fui-tab-list--subtle');
    expect(tabs()[0].type).toBe('button');
    expect(tabs()[0].querySelector('.fui-tab__icon i')).not.toBeNull();
    expect(tabs()[0].querySelector('.fui-tab__content')!.getAttribute('data-reserved')).toBe(
      'First',
    );
    expect(attributes('aria-selected')).toEqual(['false', 'false', 'false', 'false']);
    expect(attributes('tabindex')).toEqual(['0', '-1', '-1', '-1']);

    tabs()[2].click();
    tabs()[1].click();
    await fixture.whenStable();
    expect(host.value()).toBe('c');
    expect(attributes('aria-selected')).toEqual(['false', 'false', 'true', 'false']);
    expect(attributes('tabindex')).toEqual(['-1', '-1', '0', '-1']);

    tabs()[0].focus();
    await fixture.whenStable();
    expect(attributes('tabindex')).toEqual(['0', '-1', '-1', '-1']);
    tabs()[0].blur();
    await fixture.whenStable();
    expect(attributes('tabindex')).toEqual(['-1', '-1', '0', '-1']);
    host.extra.set(['d', 'e']);
    host.value.set('e');
    await fixture.whenStable();
    expect(attributes('aria-selected')).toEqual(['false', 'false', 'false', 'true']);

    host.disabled.set(true);
    await fixture.whenStable();
    expect(tabs().every((tab) => tab.disabled)).toBe(true);
  });

  it('moves the focus with the keyboard without selecting, skipping disabled tabs', async () => {
    const { fixture, host, tabs } = await setup();
    const move = (key: string) => {
      press(document.activeElement!, key);
      return tabs().indexOf(document.activeElement as HTMLButtonElement);
    };
    tabs()[0].focus();
    expect(
      ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'Home', 'End'].map(move),
    ).toEqual([2, 3, 0, 3, 0, 3]);
    expect(press(tabs()[3], 'ArrowDown').defaultPrevented).toBe(false);
    expect(host.value()).toBeUndefined();

    host.dir.set('rtl');
    await fixture.whenStable();
    expect(move('ArrowRight')).toBe(2);

    host.vertical.set(true);
    await fixture.whenStable();
    expect(move('ArrowDown')).toBe(3);
    expect(move('ArrowUp')).toBe(2);
    expect(press(tabs()[2], 'ArrowRight').defaultPrevented).toBe(false);
  });

  it('selects on focus with selectTabOnFocus', async () => {
    const { fixture, host, tabs } = await setup();
    host.onFocus.set(true);
    await fixture.whenStable();
    tabs()[0].focus();
    press(tabs()[0], 'ArrowRight');
    expect(host.value()).toBe('c');
  });

  it('slides the indicator from the previous tab', async () => {
    const { fixture, host, tabs } = await setup();
    const rects = [new DOMRect(0, 0, 100, 40), new DOMRect(), new DOMRect(200, 0, 50, 40)];
    const animate = vi.fn();
    rects.forEach((rect, i) => {
      tabs()[i].getBoundingClientRect = () => rect;
      tabs()[i].animate = animate;
    });
    host.value.set('a');
    await fixture.whenStable();
    expect(animate).not.toHaveBeenCalled();
    host.value.set('c');
    await fixture.whenStable();
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.lastCall![0][0]).toEqual({ transform: 'translateX(-175px) scaleX(2)' });
  });

  it.each(['subtle-circular', 'filled-circular'] as const)(
    'has no sliding indicator with %s',
    async (appearance) => {
      const { fixture, host, list, tabs } = await setup();
      expect(list.className).not.toContain('fui-tab-list--circular');
      host.appearance.set(appearance);
      host.value.set('a');
      await fixture.whenStable();
      expect(list.classList).toContain(`fui-tab-list--${appearance}`);
      expect(list.classList).toContain('fui-tab-list--circular');

      const animate = vi.fn();
      tabs().forEach((tab) => {
        tab.getBoundingClientRect = () => new DOMRect(0, 0, 100, 40);
        tab.animate = animate;
      });
      host.value.set('c');
      await fixture.whenStable();
      expect(tabs()[2].getAttribute('aria-selected')).toBe('true');
      expect(animate).not.toHaveBeenCalled();

      host.appearance.set('transparent');
      host.value.set('d');
      await fixture.whenStable();
      expect(animate).toHaveBeenCalledTimes(1);
    },
  );

  it('renders on the server', async () => {
    const html = await renderOnServer(HostComponent);
    expect(html).toContain('role="tablist"');
    expect(html).toContain('tabindex="0"');
  });
});
