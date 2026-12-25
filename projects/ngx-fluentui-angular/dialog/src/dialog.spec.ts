import {
  FuiMenu,
  FuiMenuTrigger,
  FuiMenuPopover,
  FuiMenuList,
  FuiMenuItem,
} from '@neko3cs/ngx-fluentui-angular/menu';
import {
  FuiPopover,
  FuiPopoverTrigger,
  FuiPopoverSurface,
} from '@neko3cs/ngx-fluentui-angular/popover';
import { InteractivityChecker } from '@angular/cdk/a11y';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FluentProvider, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { press, renderOnServer } from '../../testing/test-utils';
import {
  FuiDialog,
  FuiDialogActions,
  FuiDialogBody,
  FuiDialogContent,
  FuiDialogSurface,
  FuiDialogTitle,
  FuiDialogTitleAction,
} from './dialog';
import { FuiDialogTrigger, type FuiModalType } from './modal-base';

const surfaces = () => [...document.querySelectorAll<HTMLElement>('.fui-dialog-surface')];
const backdrops = () => [...document.querySelectorAll<HTMLElement>('.fui-modal-backdrop')];

describe('FuiDialog', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [
      FluentProvider,
      FuiDialog,
      FuiDialogActions,
      FuiDialogBody,
      FuiDialogContent,
      FuiDialogSurface,
      FuiDialogTitle,
      FuiDialogTitleAction,
      FuiDialogTrigger,
    ],
    template: `
      <fui-fluent-provider [theme]="theme" dir="rtl">
        <button id="other" type="button">Other</button>
        <fui-dialog [modalType]="modalType()" [(open)]="open">
          <button id="trigger" type="button" fuiDialogTrigger>Open</button>
          <ng-template fuiDialogSurface aria-describedby="content">
            <fui-dialog-body>
              <fui-dialog-title>
                Title
                @if (customAction()) {
                  <i fuiDialogTitleAction></i>
                }
              </fui-dialog-title>
              <fui-dialog-content id="content">Content</fui-dialog-content>
              <fui-dialog-actions position="start" fluid>
                <fui-dialog>
                  <button id="nested-trigger" type="button" fuiDialogTrigger>Nested</button>
                  <ng-template fuiDialogSurface aria-label="Nested">
                    <button id="nested-close" type="button" fuiDialogTrigger>Close nested</button>
                  </ng-template>
                </fui-dialog>
                <button id="close" type="button" fuiDialogTrigger>Close</button>
              </fui-dialog-actions>
            </fui-dialog-body>
          </ng-template>
        </fui-dialog>
      </fui-fluent-provider>
    `,
  })
  class HostComponent {
    readonly theme = webDarkTheme;
    readonly open = signal(false);
    readonly modalType = signal<FuiModalType>('modal');
    readonly customAction = signal(false);
  }

  async function setup(modalType: FuiModalType = 'modal') {
    // JSDOM has no layout, so the CDK would consider every element invisible.
    vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.modalType.set(modalType);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const get = (id: string) => document.getElementById(id)!;
    const click = async (target: string | HTMLElement) => {
      const element = typeof target === 'string' ? get(target) : target;
      element.focus();
      element.click();
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, get, click };
  }

  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  it('handles Escape on body but leaves IME cancellation alone', async () => {
    const { fixture, host, click } = await setup();
    await click('trigger');
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true }),
    );
    expect(host.open()).toBe(true);
    press(document.body, 'Escape');
    await fixture.whenStable();
    expect(host.open()).toBe(false);
  });
  @Component({
    imports: [
      FuiMenu,
      FuiMenuTrigger,
      FuiMenuPopover,
      FuiMenuList,
      FuiMenuItem,
      FuiDialog,
      FuiDialogSurface,
      FuiDialogTrigger,
      FuiPopover,
      FuiPopoverTrigger,
      FuiPopoverSurface,
    ],
    template: `
      <fui-dialog [(open)]="before">
        <ng-template fuiDialogSurface aria-label="before">
          <button fuiDialogTrigger>Close</button>
        </ng-template>
      </fui-dialog>
      <fui-dialog>
        <fui-menu>
          <button fuiMenuTrigger id="launch">Menu</button>
          <ng-template fuiMenuPopover>
            <fui-menu-list>
              <fui-menu-item id="before" (click)="before.set(true)">Before</fui-menu-item>
              <fui-menu-item id="after" (click)="after.set(true)">After</fui-menu-item>
              <fui-menu-item id="direct" fuiDialogTrigger>Direct</fui-menu-item>
              <fui-dialog>
                <fui-menu-item id="persistent" persistOnClick fuiDialogTrigger
                  >Persistent</fui-menu-item
                >
                <ng-template fuiDialogSurface aria-label="menu">
                  <input />
                </ng-template>
              </fui-dialog>
            </fui-menu-list>
          </ng-template>
        </fui-menu>
        <ng-template fuiDialogSurface aria-label="direct">
          <button fuiDialogTrigger>Close</button>
        </ng-template>
      </fui-dialog>
      <fui-dialog [(open)]="after">
        <ng-template fuiDialogSurface aria-label="after">
          <button fuiDialogTrigger>Close</button>
        </ng-template>
      </fui-dialog>
      <fui-popover>
        <button fuiPopoverTrigger id="pop">Popover</button>
        <ng-template fuiPopoverSurface>
          <fui-dialog>
            <button fuiDialogTrigger id="edit">Edit</button>
            <ng-template fuiDialogSurface aria-label="popover">
              <input />
            </ng-template>
          </fui-dialog>
        </ng-template>
      </fui-popover>
    `,
  })
  class OverlayHost {
    readonly before = signal(false);
    readonly after = signal(false);
  }
  async function overlays() {
    const fixture = TestBed.createComponent(OverlayHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    return async (selector: string) => {
      const el = document.querySelector<HTMLElement>(selector)!;
      el.focus();
      el.click();
      await fixture.whenStable();
    };
  }
  it.each(['before', 'after', 'direct'])(
    'returns focus to the menu launcher for %s',
    async (id) => {
      const click = await overlays();
      await click('#launch');
      await click('#' + id);
      await click('.fui-dialog-surface button');
      expect(document.activeElement?.id).toBe('launch');
    },
  );
  it.each([
    ['#launch', '#persistent'],
    ['#pop', '#edit'],
  ])('keeps %s open on clicks inside its dialog', async (trigger, edit) => {
    const click = await overlays();
    await click(trigger);
    await click(edit);
    await click('.fui-dialog-surface input');
    expect(document.querySelector(edit)).not.toBeNull();
    expect(surfaces()).toHaveLength(1);
  });
  it('opens as a named modal, focuses the first control and restores the focus', async () => {
    const { host, get, click } = await setup();
    expect(surfaces()).toEqual([]);
    await click('trigger');

    expect(host.open()).toBe(true);
    const [surface] = surfaces();
    expect(surface.getAttribute('role')).toBe('dialog');
    expect(surface.getAttribute('aria-modal')).toBe('true');
    const title = get(surface.getAttribute('aria-labelledby')!);
    expect([title.tagName, title.textContent!.trim()]).toEqual(['H2', 'Title']);
    expect(surface.getAttribute('aria-describedby')).toBe('content');
    expect(surface.querySelector('.fui-dialog-actions--start.fui-dialog-actions--fluid')).not.toBe(
      null,
    );
    expect(surface.querySelector('.fui-dialog-title__close')).toBeNull();
    expect(backdrops().length).toBe(1);
    expect(document.activeElement).toBe(get('nested-trigger'));

    await click('close');
    expect(host.open()).toBe(false);
    expect(surfaces()).toEqual([]);
    expect(document.activeElement).toBe(get('trigger'));
  });

  it('traps the focus', async () => {
    const { get, click } = await setup();
    await click('trigger');
    const [start, end] = document.querySelectorAll<HTMLElement>('.cdk-focus-trap-anchor');
    end.focus();
    expect(document.activeElement).toBe(get('nested-trigger'));
    start.focus();
    expect(document.activeElement).toBe(get('close'));
  });

  it.each([
    ['modal', 'dialog', false],
    ['alert', 'alertdialog', true],
  ] as const)('%s: role %s, stays open on backdrop click: %s', async (type, role, staysOpen) => {
    const { host, click } = await setup(type);
    await click('trigger');
    expect(surfaces()[0].getAttribute('role')).toBe(role);
    // Pressing the backdrop must not take the focus out of the dialog.
    const mousedown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    backdrops()[0].dispatchEvent(mousedown);
    expect(mousedown.defaultPrevented).toBe(true);
    backdrops()[0].click();
    expect(host.open()).toBe(staysOpen);
  });

  it('non-modal: leaves the page usable and has a close button', async () => {
    const { fixture, host, get, click } = await setup('non-modal');
    await click('trigger');
    const [surface] = surfaces();
    expect(backdrops()).toEqual([]);
    expect(surface.hasAttribute('aria-modal')).toBe(false);
    expect(document.querySelector('.cdk-focus-trap-anchor')).toBeNull();
    const close = surface.querySelector<HTMLElement>('.fui-dialog-title__close')!;
    expect(close.getAttribute('aria-label')).toBe('close');

    host.customAction.set(true);
    await fixture.whenStable();
    expect(surface.querySelector('.fui-dialog-title__close')).toBeNull();
    host.customAction.set(false);
    await fixture.whenStable();

    get('other').focus();
    host.open.set(false);
    await fixture.whenStable();
    expect(document.activeElement).toBe(get('other'));

    await click('trigger');
    await click(surfaces()[0].querySelector<HTMLElement>('.fui-dialog-title__close')!);
    expect(host.open()).toBe(false);
  });

  it.each(['modal', 'alert', 'non-modal'] as const)('%s closes with Escape', async (type) => {
    const { fixture, host, get, click } = await setup(type);
    await click('trigger');
    const keydown = vi.fn();
    document.body.addEventListener('keydown', keydown);
    expect(press(get('close'), 'Escape').defaultPrevented).toBe(true);
    document.body.removeEventListener('keydown', keydown);
    await fixture.whenStable();
    expect(host.open()).toBe(false);
    expect(keydown).not.toHaveBeenCalled();
  });

  it('closes nested dialogs one at a time', async () => {
    const { fixture, host, get, click } = await setup();
    await click('trigger');
    await click('nested-trigger');
    expect(surfaces().map((s) => s.getAttribute('aria-label'))).toEqual([null, 'Nested']);
    expect(surfaces()[1].hasAttribute('aria-labelledby')).toBe(false);
    expect(backdrops().map((b) => b.className.includes('nested'))).toEqual([false, true]);

    press(get('nested-close'), 'Escape');
    await fixture.whenStable();
    expect(surfaces().length).toBe(1);
    expect(host.open()).toBe(true);
    expect(document.activeElement).toBe(get('nested-trigger'));

    await click('nested-trigger');
    await click('nested-close');
    expect(surfaces().length).toBe(1);
  });

  it('non-modal: leaves Escape in the page alone', async () => {
    const { fixture, host, get, click } = await setup('non-modal');
    await click('trigger');
    get('other').focus();
    expect(press(get('other'), 'Escape').defaultPrevented).toBe(false);
    expect(host.open()).toBe(true);

    press(get('close'), 'Escape');
    await fixture.whenStable();
    expect(host.open()).toBe(false);
  });

  describe('stacked dialogs', () => {
    @Component({
      imports: [FuiDialog, FuiDialogSurface],
      template: `
        <button id="opener" type="button">Open</button>
        <fui-dialog [(open)]="first">
          <ng-template fuiDialogSurface aria-label="First">
            <button id="in-first" type="button">First</button>
          </ng-template>
        </fui-dialog>
        <fui-dialog [modalType]="secondType()" [(open)]="second">
          <ng-template fuiDialogSurface aria-label="Second">
            <button id="in-second" type="button">Second</button>
          </ng-template>
        </fui-dialog>
      `,
    })
    class StackHost {
      readonly first = signal(false);
      readonly second = signal(false);
      readonly secondType = signal<FuiModalType>('modal');
    }

    async function setupStack() {
      vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
      const fixture = TestBed.createComponent(StackHost);
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();
      document.getElementById('opener')!.focus();
      const set = async (state: { first?: boolean; second?: boolean }) => {
        if (state.first !== undefined) fixture.componentInstance.first.set(state.first);
        if (state.second !== undefined) fixture.componentInstance.second.set(state.second);
        await fixture.whenStable();
      };
      const focused = () => document.activeElement!.id;
      return { fixture, host: fixture.componentInstance, set, focused };
    }

    it('reopens above a dialog that was opened during its exit animation', async () => {
      const { fixture, host, set, focused } = await setupStack();
      await set({ first: true });
      await set({ first: false, second: true });
      await set({ first: true });
      expect(surfaces().map((s) => s.getAttribute('aria-label'))).toEqual(['Second', 'First']);
      expect(focused()).toBe('in-first');

      press(document.body, 'Escape');
      await fixture.whenStable();
      expect([host.first(), host.second()]).toEqual([false, true]);
      expect(focused()).toBe('in-second');
    });

    it.each([
      ['together', [{ first: false, second: false }]],
      ['from the bottom', [{ first: false }, { second: false }]],
      ['from the top', [{ second: false }, { first: false }]],
    ])('returns the focus to the opener when they close %s', async (_, steps) => {
      const { set, focused } = await setupStack();
      await set({ first: true });
      await set({ second: true });
      expect(focused()).toBe('in-second');
      for (const step of steps) {
        await set(step);
      }
      expect(surfaces()).toEqual([]);
      expect(focused()).toBe('opener');
    });

    it.each(['first', 'second'] as const)(
      'returns the focus to the opener after replacing the %s dialog',
      async (from) => {
        const { set, focused } = await setupStack();
        const to = from === 'first' ? 'second' : 'first';
        await set({ [from]: true });
        await set({ [from]: false, [to]: true });
        expect(focused()).toBe('in-' + to);
        await set({ [to]: false });
        expect(focused()).toBe('opener');
      },
    );

    it('does not move the focus when the modalType changes', async () => {
      const { fixture, host, set, focused } = await setupStack();
      const traps = () => document.querySelectorAll('.cdk-focus-trap-anchor').length;
      await set({ second: true });
      await set({ first: true });
      expect([focused(), traps()]).toEqual(['in-first', 4]);
      host.secondType.set('non-modal');
      await fixture.whenStable();
      expect([focused(), traps()]).toEqual(['in-first', 2]);
      await set({ first: false });
      expect(focused()).toBe('in-second');
      await set({ second: false });
      expect(focused()).toBe('opener');
    });

    it('closes the dialog with the focus below a non-modal one with Escape', async () => {
      const { fixture, host, set } = await setupStack();
      host.secondType.set('non-modal');
      await set({ first: true });
      await set({ second: true });
      document.getElementById('in-first')!.focus();
      press(document.activeElement!, 'Escape');
      await fixture.whenStable();
      expect([host.first(), host.second()]).toEqual([false, true]);
    });
  });

  it('focuses the surface without focusable content', async () => {
    @Component({
      imports: [FuiDialog, FuiDialogSurface],
      template: `
        <fui-dialog [open]="true">
          <ng-template fuiDialogSurface aria-label="Text">Text</ng-template>
        </fui-dialog>
      `,
    })
    class TextHost {}
    const fixture = TestBed.createComponent(TextHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    expect(document.activeElement).toBe(surfaces()[0]);
  });

  it('blocks scrolling only while a modal dialog is open', async () => {
    const root = document.documentElement;
    // The CDK only blocks scrolling when the page is taller than the viewport.
    vi.spyOn(root, 'scrollHeight', 'get').mockReturnValue(10_000);
    const { fixture, host, click } = await setup();
    await click('trigger');
    expect(root.classList).toContain('cdk-global-scrollblock');
    await click('close');
    expect(root.classList).not.toContain('cdk-global-scrollblock');

    host.modalType.set('non-modal');
    await fixture.whenStable();
    await click('trigger');
    expect(root.classList).not.toContain('cdk-global-scrollblock');
  });

  it('propagates the subtree theme and dir, and detaches the closed overlay', async () => {
    const { fixture, click, host } = await setup();
    await click('trigger');
    const pane = document.querySelector('.fui-modal-pane')!;
    const scope = (fixture.nativeElement as HTMLElement)
      .querySelector('fui-fluent-provider')!
      .getAttribute('data-fui-theme-scope');
    expect(scope).toBeTruthy();
    expect(pane.getAttribute('data-fui-theme-scope')).toBe(scope);
    expect(pane.getAttribute('dir')).toBe('rtl');

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    host.open.set(false);
    TestBed.tick();
    expect(pane.isConnected).toBe(true);
    vi.advanceTimersByTime(600);
    TestBed.tick();
    expect(document.querySelector('.fui-modal-pane')).toBeNull();
  });

  it('renders the trigger on the server', async () => {
    const html = await renderOnServer(HostComponent);
    expect(html).toContain('id="trigger"');
    expect(html).not.toContain('role="dialog"');
  });
});
