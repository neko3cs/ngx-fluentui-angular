import { CdkConnectedOverlay, type ConnectedOverlayPositionChange } from '@angular/cdk/overlay';
import { By } from '@angular/platform-browser';
import { getConnectedPositions } from '@neko3cs/ngx-fluentui-angular/core';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FluentProvider } from '@neko3cs/ngx-fluentui-angular/theme';
import { press, renderOnServer } from '../../testing/test-utils';
import {
  type FuiCheckedValues,
  FuiMenu,
  FuiMenuPopover,
  type FuiMenuSafeZone,
  FuiMenuTrigger,
} from './menu';
import {
  FuiMenuItem,
  FuiMenuItemIcon,
  FuiMenuItemSwitch,
  FuiMenuList,
  FuiMenuSplitGroup,
} from './menu-list';

const surfaces = () => [...document.querySelectorAll<HTMLElement>('.fui-menu-popover')];
const byId = (id: string) => document.getElementById(id)!;

describe('FuiMenu', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [
      FluentProvider,
      FuiMenu,
      FuiMenuItem,
      FuiMenuItemIcon,
      FuiMenuItemSwitch,
      FuiMenuList,
      FuiMenuPopover,
      FuiMenuSplitGroup,
      FuiMenuTrigger,
    ],
    template: `
      <button id="before" type="button">Before</button>
      <fui-fluent-provider [dir]="dir()">
        <fui-menu [inline]="inline()" [(open)]="open" [(checkedValues)]="checked">
          <button id="trigger" type="button" fuiMenuTrigger>Menu</button>
          <ng-template fuiMenuPopover>
            <fui-menu-list hasCheckmarks>
              <fui-menu-split-group id="split">
                <fui-menu-item id="main" (click)="clicks.push('main')">Open</fui-menu-item>
                <fui-menu [inline]="inline()" [safeZone]="safeZone()">
                  <fui-menu-item id="more" fuiMenuTrigger aria-label="Open with" />
                  <ng-template fuiMenuPopover>
                    <fui-menu-list>
                      <fui-menu-split-group>
                        <fui-menu-item id="sub1">Sub 1</fui-menu-item>
                        <fui-menu>
                          <fui-menu-item id="sub2" fuiMenuTrigger aria-label="Sub 2" />
                          <ng-template fuiMenuPopover><fui-menu-list /></ng-template>
                        </fui-menu>
                      </fui-menu-split-group>
                    </fui-menu-list>
                  </ng-template>
                </fui-menu>
              </fui-menu-split-group>
              <fui-menu>
                <fui-menu-item id="other" fuiMenuTrigger>Other</fui-menu-item>
                <ng-template fuiMenuPopover>
                  <fui-menu-list><fui-menu-item id="other1">Other 1</fui-menu-item></fui-menu-list>
                </ng-template>
              </fui-menu>
              <fui-menu-item-switch
                id="wifi"
                name="network"
                value="wifi"
                subText="Connected"
                secondaryContent="Home"
                ><i fuiMenuItemIcon></i>Wi-Fi</fui-menu-item-switch
              >
              <fui-menu-item-switch id="off" name="network" value="off" disabled
                >Off</fui-menu-item-switch
              >
            </fui-menu-list>
          </ng-template>
        </fui-menu>
      </fui-fluent-provider>
    `,
  })
  class HostComponent {
    readonly dir = signal<'ltr' | 'rtl'>('ltr');
    readonly inline = signal(false);
    readonly open = signal(false);
    readonly safeZone = signal<FuiMenuSafeZone>(false);
    readonly checked = signal<FuiCheckedValues>({});
    readonly clicks: string[] = [];
  }

  async function setup(init: (host: HostComponent) => void = () => {}) {
    const fixture = TestBed.createComponent(HostComponent);
    const host = fixture.componentInstance;
    init(host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const click = async (id: string) => {
      byId(id).click();
      await fixture.whenStable();
    };
    const key = async (name: string) => {
      const event = press(document.activeElement!, name);
      await fixture.whenStable();
      return event;
    };
    await click('trigger');
    return { fixture, host, click, key, focused: () => document.activeElement!.id };
  }

  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  describe('FuiMenuItemSwitch', () => {
    it('toggles its checked value without closing the menu', async () => {
      const { host, click, key } = await setup();
      const item = byId('wifi');
      expect(item.className).toContain('fui-menu-item');
      expect(item.getAttribute('role')).toBe('menuitemcheckbox');
      expect(item.getAttribute('aria-checked')).toBe('false');
      await click('wifi');
      expect(item.getAttribute('aria-checked')).toBe('true');
      expect(host.checked()).toEqual({ network: ['wifi'] });
      item.focus();
      await key(' ');
      expect(host.checked()).toEqual({ network: [] });
      expect(host.open()).toBe(true);

      await click('off');
      expect(host.checked()).toEqual({ network: [] });
    });

    it('shows a switch instead of a checkmark', async () => {
      const { click } = await setup();
      const item = byId('wifi');
      const switchElement = item.querySelector('.fui-menu-item__switch')!;
      expect(item.querySelector('.fui-menu-item__checkmark')).toBeNull();
      expect(item.querySelector('.fui-menu-item__icon i')).not.toBeNull();
      expect(item.querySelector('.fui-menu-item__sub-text')!.textContent).toBe('Connected');
      expect(item.querySelector('.fui-menu-item__secondary')!.textContent).toBe('Home');
      expect(switchElement.classList).not.toContain('fui-menu-item__switch--checked');
      await click('wifi');
      expect(switchElement.classList).toContain('fui-menu-item__switch--checked');
    });
  });

  describe('FuiMenuSplitGroup', () => {
    it('moves between the action and the submenu, which opens from its trigger', async () => {
      const { key, focused } = await setup();
      expect(byId('split').getAttribute('role')).toBe('group');
      expect(focused()).toBe('main');
      expect((await key('ArrowRight')).defaultPrevented).toBe(true);
      expect(focused()).toBe('more');
      expect(surfaces()).toHaveLength(1);
      await key('ArrowLeft');
      expect(focused()).toBe('main');
      expect((await key('ArrowLeft')).defaultPrevented).toBe(false);

      // Vertical keys visit both items, like in React v9.
      const visited = [];
      for (const name of ['ArrowDown', 'ArrowDown', 'ArrowUp']) {
        await key(name);
        visited.push(focused());
      }
      expect(visited).toEqual(['more', 'other', 'more']);
      await key('ArrowRight');
      expect(surfaces()).toHaveLength(2);
      expect(focused()).toBe('sub1');
    });

    it('does not close the submenu that contains it before its first item', async () => {
      const { key, focused } = await setup();
      byId('more').focus();
      await key('ArrowRight');
      await key('ArrowRight');
      expect(focused()).toBe('sub2');
      await key('ArrowLeft');
      expect(focused()).toBe('sub1');
      expect(surfaces()).toHaveLength(2);
      await key('ArrowLeft');
      expect(focused()).toBe('more');
      expect(surfaces()).toHaveLength(1);
    });

    it('mirrors the arrow keys in RTL and runs the action', async () => {
      const { host, click, key, focused } = await setup((h) => h.dir.set('rtl'));
      await key('ArrowLeft');
      expect(focused()).toBe('more');
      await key('ArrowRight');
      expect(focused()).toBe('main');
      await click('main');
      expect(host.clicks).toEqual(['main']);
      expect(host.open()).toBe(false);
    });
  });

  describe('inline', () => {
    // jsdom has no Popover API.
    beforeEach(() => {
      HTMLElement.prototype.showPopover = () => {};
    });
    afterEach(() => {
      delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
    });

    it('renders the root menu after its trigger, but submenus under the body', async () => {
      const { host, click, key, focused } = await setup((h) => h.inline.set(true));
      const trigger = byId('trigger');
      const [root] = surfaces();
      expect(trigger.closest('fui-menu')!.contains(root)).toBe(true);
      expect(trigger.compareDocumentPosition(root) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

      byId('more').focus();
      await key('ArrowRight');
      const submenu = byId('sub1').closest('.fui-menu-popover')!;
      expect(submenu.closest('.cdk-overlay-container')).not.toBeNull();
      await key('Escape');
      expect(focused()).toBe('more');
      await key('Escape');
      expect(host.open()).toBe(false);
      expect(focused()).toBe('trigger');

      await click('trigger');
      await click('before');
      expect(host.open()).toBe(false);
    });
  });

  describe('safeZone', () => {
    const area = () => document.querySelector('.fui-menu-safe-zone__area');

    async function hoverSubmenu(safeZone: FuiMenuSafeZone) {
      const context = await setup((h) => h.safeZone.set(safeZone));
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const wait = (time: number) => {
        vi.advanceTimersByTime(time);
        TestBed.tick();
      };
      const mouse = (el: Element, type: 'enter' | 'leave' | 'move', time = 0) => {
        el.dispatchEvent(new MouseEvent(`mouse${type}`, { clientX: 5, clientY: 5 }));
        TestBed.tick();
        wait(time);
      };
      const more = byId('more');
      more.getBoundingClientRect = () => new DOMRect(0, 0, 10, 10);
      mouse(more, 'enter');
      mouse(more, 'move', 500);
      const surface = surfaces()[1];
      return { ...context, more, surface, mouse, wait };
    }

    /** Lays out the submenu, which has no size in jsdom, and moves the pointer on the trigger. */
    function showArea({ more, surface, mouse }: Awaited<ReturnType<typeof hoverSubmenu>>) {
      surface.getBoundingClientRect = () => new DOMRect(10, 0, 100, 100);
      mouse(more, 'move');
      return area()!;
    }

    beforeEach(() => {
      document.elementsFromPoint = () => [];
    });
    afterEach(() => {
      delete (document as Partial<Document>).elementsFromPoint;
    });

    it('is not rendered by default', async () => {
      const context = await hoverSubmenu(false);
      expect(showArea(context)).toBeNull();
      expect(document.querySelector('fui-menu-safe-zone')).toBeNull();
    });

    it('covers the way to the submenu once it is positioned, without another movement', async () => {
      const { fixture, surface } = await hoverSubmenu(true);
      const path = area()!.getAttribute('d');
      surface.getBoundingClientRect = () => new DOMRect(10, 0, 100, 100);
      for (const { injector } of fixture.debugElement.queryAllNodes(
        By.directive(CdkConnectedOverlay),
      )) {
        const [connectionPair] = getConnectedPositions('after-top', 0, false);
        injector
          .get(CdkConnectedOverlay)
          .positionChange.emit({ connectionPair } as ConnectedOverlayPositionChange);
      }
      TestBed.tick();
      const updated = area()!.getAttribute('d');
      expect(updated).not.toBe(path);
      expect(updated).toContain('10,100');
    });

    it('keeps the submenu open while the pointer moves across it', async () => {
      const context = await hoverSubmenu(true);
      const { more, surface, mouse, wait } = context;
      const zone = showArea(context);
      mouse(more, 'leave');
      mouse(zone, 'enter', 299);
      for (let i = 0; i < 4; i++) {
        mouse(zone, 'move', 299);
      }
      expect(surfaces()).toHaveLength(2);

      mouse(surface, 'enter');
      expect(area()).toBeNull();
      wait(5000);
      expect(surfaces()).toHaveLength(2);
    });

    it('closes the submenu when the pointer rests, and opens the one below it', async () => {
      const context = await hoverSubmenu({ timeout: 100 });
      const { more, mouse } = context;
      const zone = showArea(context);
      document.elementsFromPoint = () => [zone, byId('other')];
      mouse(more, 'leave');
      mouse(zone, 'enter', 99);
      expect(byId('sub1')).not.toBeNull();
      mouse(zone, 'move', 100);
      expect(byId('sub1')).toBeNull();
      expect(byId('other1')).not.toBeNull();
      expect(context.focused()).toBe('other');
    });

    it('closes the submenu after the pointer has left the area for another place', async () => {
      const context = await hoverSubmenu(true);
      const { more, mouse, wait } = context;
      const zone = showArea(context);
      const elementsFromPoint = vi.fn(() => []);
      document.elementsFromPoint = elementsFromPoint;
      mouse(more, 'leave');
      mouse(zone, 'enter');
      mouse(zone, 'leave');
      wait(300);
      expect(surfaces()).toHaveLength(1);
      expect(elementsFromPoint).not.toHaveBeenCalled();
    });

    it('is removed when the pointer rests on the trigger', async () => {
      const context = await hoverSubmenu(true);
      showArea(context);
      context.wait(1999);
      expect(area()).not.toBeNull();
      context.wait(1);
      expect(area()).toBeNull();
      expect(surfaces()).toHaveLength(2);
    });
  });

  // Last, because the server rendering replaces the global DOM classes.
  it('renders an open list on the server', async () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [
        FuiMenu,
        FuiMenuItem,
        FuiMenuItemSwitch,
        FuiMenuList,
        FuiMenuPopover,
        FuiMenuSplitGroup,
        FuiMenuTrigger,
      ],
      template: `
        <fui-menu-list>
          <fui-menu-split-group>
            <fui-menu-item>Open</fui-menu-item>
            <fui-menu safeZone>
              <fui-menu-item fuiMenuTrigger aria-label="Open with" />
              <ng-template fuiMenuPopover><fui-menu-list /></ng-template>
            </fui-menu>
          </fui-menu-split-group>
          <fui-menu-item-switch name="network" value="wifi">Wi-Fi</fui-menu-item-switch>
        </fui-menu-list>
      `,
    })
    class ServerHost {}
    const html = await renderOnServer(ServerHost);
    expect(html).toContain('fui-menu-split-group');
    expect(html).toContain('role="menuitemcheckbox"');
  });
});
