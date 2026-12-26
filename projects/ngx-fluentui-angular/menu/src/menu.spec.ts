import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RouterLink, provideRouter } from '@angular/router';
import { FuiDialog, FuiDialogSurface } from '@neko3cs/ngx-fluentui-angular/dialog';
import { FluentProvider, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { press, renderOnServer } from '../../testing/test-utils';
import { type FuiCheckedValues, FuiMenu, FuiMenuPopover, FuiMenuTrigger } from './menu';
import {
  FuiMenuDivider,
  FuiMenuGroup,
  FuiMenuGroupHeader,
  FuiMenuItem,
  FuiMenuItemCheckbox,
  FuiMenuItemIcon,
  FuiMenuItemRadio,
  FuiMenuItemSecondaryContent,
  FuiMenuList,
} from './menu-list';

const surfaces = () => [...document.querySelectorAll<HTMLElement>('.fui-menu-popover')];
const byId = (id: string) => document.getElementById(id)!;

describe('FuiMenu', () => {
  const imports = [
    FluentProvider,
    FuiMenu,
    FuiMenuDivider,
    FuiMenuGroup,
    FuiMenuGroupHeader,
    FuiMenuItem,
    FuiMenuItemCheckbox,
    FuiMenuItemIcon,
    FuiMenuItemRadio,
    FuiMenuItemSecondaryContent,
    FuiMenuList,
    FuiMenuPopover,
    FuiMenuTrigger,
  ];

  @Component({
    selector: 'fui-ssr-root',
    imports,
    template: `
      <button id="before" type="button">Before</button>
      <fui-fluent-provider [theme]="theme" [dir]="dir()">
        <fui-menu
          [openOnHover]="openOnHover()"
          [openOnContext]="openOnContext()"
          [persistOnItemClick]="persist()"
          [(open)]="open"
          [(checkedValues)]="checked"
        >
          <button id="trigger" type="button" fuiMenuTrigger>Menu</button>
          <ng-template fuiMenuPopover>
            <fui-menu-list>
              <fui-menu-item
                id="new"
                subText="Description"
                secondaryContent="Ctrl+N"
                (click)="clicks.push('new')"
              >
                <i fuiMenuItemIcon></i>New
              </fui-menu-item>
              <fui-menu-item id="open" disabled (click)="clicks.push('open')">Open</fui-menu-item>
              <a id="link" fuiMenuItem href="#link">Link</a>
              <fui-menu-divider />
              <fui-menu>
                <fui-menu-item id="more" fuiMenuTrigger>More</fui-menu-item>
                <ng-template fuiMenuPopover>
                  <fui-menu-list>
                    <fui-menu-item id="sub1" (click)="clicks.push('sub1')">Sub 1</fui-menu-item>
                    <fui-menu-item id="sub2">Sub 2</fui-menu-item>
                  </fui-menu-list>
                </ng-template>
              </fui-menu>
              <fui-menu-group>
                <fui-menu-group-header>View</fui-menu-group-header>
                <fui-menu-item-checkbox id="ruler" name="show" value="ruler">
                  Ruler<b fuiMenuItemSecondaryContent>R</b>
                </fui-menu-item-checkbox>
                <fui-menu-item-checkbox id="grid" name="show" value="grid"
                  >Grid</fui-menu-item-checkbox
                >
                <fui-menu-item-radio id="small" name="size" value="s">Small</fui-menu-item-radio>
                <fui-menu-item-radio id="large" name="size" value="l">Large</fui-menu-item-radio>
              </fui-menu-group>
            </fui-menu-list>
          </ng-template>
        </fui-menu>
      </fui-fluent-provider>
    `,
  })
  class HostComponent {
    readonly theme = webDarkTheme;
    readonly dir = signal<'ltr' | 'rtl'>('ltr');
    readonly open = signal(false);
    readonly openOnHover = signal(false);
    readonly openOnContext = signal(false);
    readonly persist = signal(false);
    readonly checked = signal<FuiCheckedValues>({ size: ['s'] });
    readonly clicks: string[] = [];
  }

  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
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
    const focused = () => document.activeElement!.id;
    return { fixture, host: fixture.componentInstance, click, key, focused };
  }

  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  it('opens a menu named by the trigger and focuses the first item', async () => {
    const { click, focused } = await setup();
    const trigger = byId('trigger');
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    await click('trigger');

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    // Browsers would otherwise move the focus to a scrollable menu on Tab.
    expect(surfaces()[0].getAttribute('tabindex')).toBe('-1');
    // The surface slides in from this side.
    expect(surfaces()[0].dataset['fuiSide']).toMatch(/^(above|below)$/);
    const list = surfaces()[0].querySelector('[role="menu"]')!;
    expect(list.getAttribute('aria-labelledby')).toBe('trigger');
    expect(focused()).toBe('new');
    const item = byId('new');
    expect(item.getAttribute('role')).toBe('menuitem');
    expect(item.querySelector('.fui-menu-item__icon i')).not.toBeNull();
    expect(item.querySelector('.fui-menu-item__sub-text')!.textContent).toBe('Description');
    expect(item.querySelector('.fui-menu-item__secondary')!.textContent).toBe('Ctrl+N');
    const group = surfaces()[0].querySelector('[role="group"]')!;
    expect(byId(group.getAttribute('aria-labelledby')!).textContent).toBe('View');

    await click('trigger');
    expect(surfaces()).toEqual([]);
    expect(focused()).toBe('trigger');
  });

  it('navigates with arrow keys, Home, End and first letters', async () => {
    const { key, focused } = await setup();
    byId('trigger').focus();
    expect((await key('ArrowDown')).defaultPrevented).toBe(true);
    const visited = [];
    for (const name of ['ArrowUp', 'ArrowDown', 'ArrowDown', 'End', 'Home', 'l', 'l', 's', 'x']) {
      await key(name);
      visited.push(focused());
    }
    // Disabled items can be focused, like in React v9.
    expect(visited).toEqual([
      'large',
      'new',
      'open',
      'large',
      'new',
      'link',
      'large',
      'small',
      'small',
    ]);
  });

  it('activates items with Enter and Space, closing the menu', async () => {
    const { host, click, key, focused } = await setup();
    for (const name of ['Enter', ' ']) {
      await click('trigger');
      await key(name);
      expect(surfaces()).toEqual([]);
      expect(focused()).toBe('trigger');
    }
    expect(host.clicks).toEqual(['new', 'new']);
  });

  it('suppresses clicks on disabled items and can stay open', async () => {
    const { fixture, host, click } = await setup();
    await click('trigger');
    await click('open');
    expect(byId('open').getAttribute('aria-disabled')).toBe('true');
    expect(host.clicks).toEqual([]);
    expect(surfaces().length).toBe(1);

    host.persist.set(true);
    await fixture.whenStable();
    await click('new');
    expect(host.clicks).toEqual(['new']);
    expect(surfaces().length).toBe(1);
  });

  it('closes with Escape without reaching ancestors, and with outside clicks', async () => {
    const { host, click, key, focused } = await setup();
    await click('trigger');
    press(byId('new'), 'Escape', { isComposing: true });
    expect(host.open()).toBe(true);
    const keydown = vi.fn();
    document.body.addEventListener('keydown', keydown);
    await key('Escape');
    document.body.removeEventListener('keydown', keydown);
    expect(host.open()).toBe(false);
    expect(focused()).toBe('trigger');
    expect(keydown).not.toHaveBeenCalled();

    await click('trigger');
    byId('before').focus();
    await click('before');
    expect(host.open()).toBe(false);
    expect(focused()).toBe('before');
  });

  it('closes with Tab, continuing from the trigger', async () => {
    const { host, click, key, focused } = await setup();
    await click('trigger');
    byId('more').focus();
    await key('ArrowRight');
    expect(focused()).toBe('sub1');
    expect((await key('Tab')).defaultPrevented).toBe(false);
    expect(host.open()).toBe(false);
    expect(surfaces()).toEqual([]);
    expect(focused()).toBe('trigger');
  });

  it('toggles checkbox items and selects radio items without closing', async () => {
    const { host, click } = await setup();
    await click('trigger');
    expect(byId('small').getAttribute('aria-checked')).toBe('true');
    await click('ruler');
    await click('grid');
    await click('ruler');
    await click('large');
    expect(host.checked()).toEqual({ show: ['grid'], size: ['l'] });
    const checked = ['ruler', 'grid', 'small', 'large'].map((id) =>
      byId(id).getAttribute('aria-checked'),
    );
    expect(checked).toEqual(['false', 'true', 'false', 'true']);
    expect(surfaces().length).toBe(1);
  });

  it('opens and closes submenus with the keyboard', async () => {
    const { fixture, host, click, key, focused } = await setup();
    await click('trigger');
    const more = byId('more');
    expect(more.getAttribute('aria-haspopup')).toBe('menu');
    expect(more.querySelector('.fui-menu-item__submenu')).not.toBeNull();
    more.focus();
    for (const [open, close] of [
      ['ArrowRight', 'ArrowLeft'],
      ['Enter', 'Escape'],
    ]) {
      await key(open);
      expect(surfaces().length).toBe(2);
      expect(more.getAttribute('aria-expanded')).toBe('true');
      expect(focused()).toBe('sub1');
      await key('ArrowDown');
      expect(focused()).toBe('sub2');
      await key(close);
      expect(surfaces().length).toBe(1);
      expect(focused()).toBe('more');
    }

    host.dir.set('rtl');
    await fixture.whenStable();
    await key('ArrowLeft');
    expect(focused()).toBe('sub1');
    await click('sub1');
    expect(host.clicks).toEqual(['sub1']);
    expect(host.open()).toBe(false);
    expect(focused()).toBe('trigger');
  });

  it('opens submenus on hover and closes them when another item is hovered', async () => {
    const { fixture, click, focused } = await setup();
    await click('trigger');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const mouse = (el: HTMLElement, type: 'enter' | 'leave', wait = 0) => {
      el.dispatchEvent(new MouseEvent(`mouse${type}`));
      if (type === 'enter') {
        el.dispatchEvent(new MouseEvent('mousemove'));
      }
      vi.advanceTimersByTime(wait);
      TestBed.tick();
    };
    mouse(byId('more'), 'enter', 499);
    expect(surfaces().length).toBe(1);
    mouse(byId('more'), 'enter', 500);
    expect(surfaces().length).toBe(2);
    // Hovering does not move the focus into the submenu.
    expect(focused()).toBe('more');

    mouse(byId('more'), 'leave', 300);
    mouse(surfaces()[1], 'enter', 1000);
    expect(surfaces().length).toBe(2);

    mouse(byId('new'), 'enter', 499);
    expect(surfaces().length).toBe(2);
    mouse(surfaces()[0], 'enter', 1);
    expect(surfaces().length).toBe(1);
    expect(focused()).toBe('new');
    fixture.destroy();
  });

  it('opens on hover or on the context menu when asked', async () => {
    const { fixture, host, click } = await setup();
    host.openOnContext.set(true);
    await fixture.whenStable();
    const trigger = byId('trigger');
    expect(trigger.hasAttribute('aria-haspopup')).toBe(false);
    await click('trigger');
    expect(host.open()).toBe(false);
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    trigger.dispatchEvent(event);
    await fixture.whenStable();
    expect(event.defaultPrevented).toBe(true);
    expect(surfaces().length).toBe(1);

    trigger.dispatchEvent(new MouseEvent('auxclick', { button: 2, bubbles: true }));
    await fixture.whenStable();
    expect(host.open()).toBe(true);
    await click('before');
    expect(host.open()).toBe(false);
    host.openOnContext.set(false);
    host.openOnHover.set(true);
    await fixture.whenStable();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(500);
    expect(host.open()).toBe(true);
    trigger.dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(500);
    expect(host.open()).toBe(false);
  });

  it('propagates the subtree theme and dir', async () => {
    const { fixture, host, click } = await setup();
    host.dir.set('rtl');
    await fixture.whenStable();
    await click('trigger');
    const pane = surfaces()[0].closest('.cdk-overlay-pane')!;
    expect(pane.getAttribute('data-fui-theme-scope')).toBeTruthy();
    expect(pane.getAttribute('dir')).toBe('rtl');
  });

  it('keeps a normal menu independent inside a context trigger and blocks disabled links', async () => {
    @Component({
      imports: [FuiMenu, FuiMenuTrigger, FuiMenuPopover, FuiMenuList, FuiMenuItem],
      template: `
        <fui-menu openOnContext>
          <div fuiMenuTrigger>
            <fui-menu>
              <button id="inner" fuiMenuTrigger>Inner</button>
              <ng-template fuiMenuPopover>
                <fui-menu-list>
                  <a fuiMenuItem id="disabledLink" href="#target" [disabled]="disabled()">Link</a>
                </fui-menu-list>
              </ng-template>
            </fui-menu>
          </div>
        </fui-menu>
      `,
    })
    class NestedMenu {
      readonly disabled = signal(true);
    }
    const fixture = TestBed.createComponent(NestedMenu);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    press(byId('inner'), 'ArrowDown');
    await fixture.whenStable();
    const link = byId('disabledLink');
    expect(link.hasAttribute('href')).toBe(false);
    expect(
      link.dispatchEvent(
        new MouseEvent('auxclick', { button: 1, bubbles: true, cancelable: true }),
      ),
    ).toBe(false);
    fixture.componentInstance.disabled.set(false);
    await fixture.whenStable();
    expect(link.getAttribute('href')).toBe('#target');
    link.click();
    await fixture.whenStable();
    expect(surfaces()).toHaveLength(0);
  });

  it('sanitizes and updates links, removing them while the item is disabled', async () => {
    @Component({
      imports: [FuiMenuItem, FuiMenuList, RouterLink],
      template: `
        <fui-menu-list aria-label="Links">
          <a id="input" fuiMenuItem [href]="url()" [disabled]="disabled()">Input</a>
          <a id="attribute" fuiMenuItem [attr.href]="url()" [disabled]="disabled()">Attribute</a>
          <a id="router" fuiMenuItem [routerLink]="path()" [disabled]="disabled()">Router</a>
        </fui-menu-list>
      `,
    })
    class LinkHost {
      readonly url = signal<string | undefined>('#a');
      readonly path = signal('/a');
      readonly disabled = signal(false);
    }
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(LinkHost);
    const { url, path, disabled } = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    const hrefs = async () => {
      await fixture.whenStable();
      return ['input', 'attribute', 'router'].map((id) => byId(id).getAttribute('href'));
    };
    expect(await hrefs()).toEqual(['#a', '#a', '/a']);
    url.set('javascript:alert(1)');
    const unsafe = 'unsafe:javascript:alert(1)';
    expect(await hrefs()).toEqual([unsafe, unsafe, '/a']);

    disabled.set(true);
    expect(await hrefs()).toEqual([null, null, null]);
    url.set('#b');
    path.set('/b');
    expect(await hrefs()).toEqual([null, null, null]);
    disabled.set(false);
    expect(await hrefs()).toEqual(['#b', '#b', '/b']);

    url.set(undefined);
    expect(await hrefs()).toEqual([null, null, '/b']);
  });

  it('is named by the trigger when it is opened with [open]', async () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiMenu, FuiMenuTrigger, FuiMenuPopover, FuiMenuList],
      template: `
        <fui-menu [open]="first()">
          <button class="generated" type="button" fuiMenuTrigger>First</button>
          <ng-template fuiMenuPopover><fui-menu-list /></ng-template>
        </fui-menu>
        <fui-menu [openOnContext]="onContext()" [open]="second()">
          <button type="button" [id]="'bound'" fuiMenuTrigger>Second</button>
          <ng-template fuiMenuPopover><fui-menu-list /></ng-template>
        </fui-menu>
      `,
    })
    class OpenHost {
      readonly first = signal(true);
      readonly second = signal(false);
      readonly onContext = signal(false);
    }
    const fixture = TestBed.createComponent(OpenHost);
    const { first, second, onContext } = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    const names = async () => {
      await fixture.whenStable();
      return surfaces().map((s) =>
        s.querySelector('[role="menu"]')!.getAttribute('aria-labelledby'),
      );
    };
    const generated = await names();
    expect(byId(generated[0]!).className).toBe('generated');

    first.set(false);
    second.set(true);
    expect(await names()).toEqual(['bound']);
    expect(byId('bound').textContent).toBe('Second');

    // The trigger of a context menu is the area that it belongs to, not its name.
    second.set(false);
    await names();
    onContext.set(true);
    second.set(true);
    expect(await names()).toEqual([null]);

    expect(await renderOnServer(OpenHost)).toContain('id="fui-menu-trigger-1"');
  });

  it('returns the focus of an independent dialog to the trigger after closing', async () => {
    @Component({
      imports: [
        FuiDialog,
        FuiDialogSurface,
        FuiMenu,
        FuiMenuItem,
        FuiMenuList,
        FuiMenuPopover,
        FuiMenuTrigger,
      ],
      template: `
        <fui-menu persistOnItemClick [(open)]="menu">
          <button id="launch" type="button" fuiMenuTrigger>Menu</button>
          <ng-template fuiMenuPopover>
            <fui-menu-list>
              <fui-menu-item id="item" (click)="dialog.set(true)">Edit</fui-menu-item>
            </fui-menu-list>
          </ng-template>
        </fui-menu>
        <fui-dialog [(open)]="dialog">
          <ng-template fuiDialogSurface aria-label="Edit">Text</ng-template>
        </fui-dialog>
      `,
    })
    class DialogHost {
      readonly menu = signal(true);
      readonly dialog = signal(false);
    }
    const fixture = TestBed.createComponent(DialogHost);
    const { menu, dialog } = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    expect(document.activeElement).toBe(byId('item'));
    byId('item').click();
    await fixture.whenStable();
    menu.set(false);
    await fixture.whenStable();
    expect(document.activeElement!.className).toContain('fui-dialog-surface');
    dialog.set(false);
    await fixture.whenStable();
    expect(document.activeElement).toBe(byId('launch'));
  });

  it('a list on its own is one tab stop with its own checked values', async () => {
    @Component({
      imports: [FuiMenuItem, FuiMenuItemCheckbox, FuiMenuList],
      template: `
        <fui-menu-list aria-label="Tools" hasIcons hasCheckmarks [(checkedValues)]="checked">
          <fui-menu-item id="cut">Cut</fui-menu-item>
          <fui-menu-item-checkbox id="bold" name="style" value="b">Bold</fui-menu-item-checkbox>
        </fui-menu-list>
      `,
    })
    class ListHost {
      readonly checked = signal<FuiCheckedValues>({});
    }
    const fixture = TestBed.createComponent(ListHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const tabIndexes = () => ['cut', 'bold'].map((id) => byId(id).tabIndex);
    expect(tabIndexes()).toEqual([0, -1]);
    expect(byId('cut').querySelector('.fui-menu-item__icon')).not.toBeNull();
    expect(byId('cut').querySelector('.fui-menu-item__checkmark')).not.toBeNull();

    byId('cut').focus();
    press(byId('cut'), 'ArrowDown');
    press(byId('bold'), ' ');
    await fixture.whenStable();
    expect(tabIndexes()).toEqual([-1, 0]);
    expect(fixture.componentInstance.checked()).toEqual({ style: ['b'] });
  });

  it('does not open a submenu under a stationary pointer until the pointer moves', async () => {
    const { fixture, click } = await setup();
    await click('trigger');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    byId('more').dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(600);
    TestBed.tick();
    expect(surfaces().length).toBe(1);

    byId('more').dispatchEvent(new MouseEvent('mousemove', { bubbles: true }));
    vi.advanceTimersByTime(500);
    TestBed.tick();
    expect(surfaces().length).toBe(2);
    fixture.destroy();
  });

  it('moves focus to a menu item on mousemove, not on stationary mouseenter', async () => {
    const { fixture, click } = await setup();
    await click('trigger');
    const items = [...surfaces()[0].querySelectorAll<HTMLElement>('[role="menuitem"]')];
    expect(document.activeElement).toBe(items[0]);
    items[1].dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();
    expect(document.activeElement).toBe(items[0]);
    items[1].dispatchEvent(new MouseEvent('mousemove'));
    await fixture.whenStable();
    expect(document.activeElement).toBe(items[1]);
  });

  it('updates overlay position when positioning changes while open', async () => {
    @Component({
      imports: [FuiMenu, FuiMenuItem, FuiMenuList, FuiMenuPopover, FuiMenuTrigger],
      template: `
        <fui-menu [positioning]="positioning()" [(open)]="open">
          <button id="pos-menu-trigger" type="button" fuiMenuTrigger>Menu</button>
          <ng-template fuiMenuPopover>
            <fui-menu-list>
              <fui-menu-item>One</fui-menu-item>
            </fui-menu-list>
          </ng-template>
        </fui-menu>
      `,
    })
    class MenuPositioningHost {
      readonly open = signal(true);
      readonly positioning = signal<'above' | 'below'>('above');
    }

    const fixture = TestBed.createComponent(MenuPositioningHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    try {
      expect(surfaces()[0].dataset['fuiSide']).toBe('above');
      fixture.componentInstance.positioning.set('below');
      await fixture.whenStable();
      expect(surfaces()[0].dataset['fuiSide']).toBe('below');
    } finally {
      fixture.nativeElement.remove();
    }
  });

  it('resolves focus past a closed kept dialog when closing a menu opened inside it', async () => {
    @Component({
      imports: [
        FuiDialog,
        FuiDialogSurface,
        FuiMenu,
        FuiMenuItem,
        FuiMenuList,
        FuiMenuPopover,
        FuiMenuTrigger,
      ],
      template: `
        <button id="open-dialog" type="button" (click)="dialog.set(true)">Open</button>
        <fui-dialog [unmountOnClose]="false" [(open)]="dialog">
          <ng-template fuiDialogSurface aria-label="Dialog">
            <fui-menu persistOnItemClick [(open)]="menu">
              <button id="open-menu" type="button" fuiMenuTrigger>Menu</button>
              <ng-template fuiMenuPopover>
                <fui-menu-list>
                  <fui-menu-item id="close-dialog" (click)="dialog.set(false)">
                    Close dialog
                  </fui-menu-item>
                </fui-menu-list>
              </ng-template>
            </fui-menu>
          </ng-template>
        </fui-dialog>
      `,
    })
    class KeptDialogMenuHost {
      readonly dialog = signal(false);
      readonly menu = signal(false);
    }

    const fixture = TestBed.createComponent(KeptDialogMenuHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    try {
      const openDialog = byId('open-dialog');
      openDialog.focus();
      openDialog.click();
      await fixture.whenStable();

      byId('open-menu').click();
      await fixture.whenStable();
      const closeDialog = byId('close-dialog');
      expect(document.activeElement).toBe(closeDialog);

      closeDialog.click();
      await fixture.whenStable();
      press(closeDialog, 'Escape');
      await fixture.whenStable();
      expect(document.activeElement).toBe(openDialog);
    } finally {
      fixture.nativeElement.remove();
    }
  });

  it('renders the trigger on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('aria-haspopup="menu"');
  });
});
