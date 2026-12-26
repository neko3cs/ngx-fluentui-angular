import { InteractivityChecker } from '@angular/cdk/a11y';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FuiDialog,
  FuiDialogSurface,
  FuiDialogTrigger,
  type FuiModalType,
} from '@neko3cs/ngx-fluentui-angular/dialog';
import { FuiDropdown, FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';
import { FluentProvider, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { press, renderOnServer } from '../../testing/test-utils';
import { FuiPopover, FuiPopoverSurface, FuiPopoverTrigger } from './popover';

const surface = () => document.querySelector<HTMLElement>('.fui-popover-surface');

describe('FuiPopover', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FluentProvider, FuiPopover, FuiPopoverSurface, FuiPopoverTrigger],
    template: `
      <button id="before" type="button">Before</button>
      <fui-fluent-provider [theme]="theme" dir="rtl">
        <fui-popover
          appearance="brand"
          size="small"
          withArrow
          [inline]="inline()"
          [coverTarget]="coverTarget()"
          [trapFocus]="trapFocus()"
          [openOnHover]="openOnHover()"
          [openOnContext]="openOnContext()"
          [(open)]="open"
        >
          <button id="trigger" type="button" fuiPopoverTrigger>Open</button>
          <ng-template fuiPopoverSurface aria-label="Details">
            <button id="one" type="button">One</button><button id="two" type="button">Two</button>
          </ng-template>
        </fui-popover>
      </fui-fluent-provider>
    `,
  })
  class HostComponent {
    readonly theme = webDarkTheme;
    readonly open = signal(false);
    readonly inline = signal(false);
    readonly coverTarget = signal(false);
    readonly trapFocus = signal(false);
    readonly openOnHover = signal(false);
    readonly openOnContext = signal(false);
  }

  async function setup(
    state: Partial<Record<'inline' | 'trapFocus' | 'openOnHover' | 'openOnContext', true>>,
  ) {
    // JSDOM has no layout, so the CDK would consider every element invisible.
    vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
    const fixture = TestBed.createComponent(HostComponent);
    const host = fixture.componentInstance;
    for (const key of Object.keys(state) as (keyof typeof state)[]) {
      host[key].set(true);
    }
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const get = (id: string) => document.getElementById(id)!;
    const click = async (el: HTMLElement) => {
      el.click();
      await fixture.whenStable();
    };
    return { fixture, host, get, click, trigger: get('trigger') };
  }

  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  it('toggles with the trigger, moving the focus in and back', async () => {
    const { host, get, click, trigger } = await setup({});
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(surface()).toBeNull();

    await click(trigger);
    expect(host.open()).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(surface()!.getAttribute('role')).toBe('group');
    expect(surface()!.hasAttribute('aria-modal')).toBe(false);
    expect(surface()!.getAttribute('aria-label')).toBe('Details');
    expect(surface()!.className).toContain('fui-popover-surface--small');
    expect(surface()!.className).toContain('fui-popover-surface--brand');
    expect(surface()!.querySelector('.fui-arrow')).not.toBeNull();
    expect(document.activeElement).toBe(get('one'));

    await click(trigger);
    expect(surface()).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('closes with Escape from the surface or trigger without reaching ancestors', async () => {
    const { fixture, get, click, trigger } = await setup({});
    const keydown = vi.fn();
    document.body.addEventListener('keydown', keydown);
    for (const id of ['one', 'trigger']) {
      await click(trigger);
      expect(press(get(id), 'Escape').defaultPrevented).toBe(true);
      await fixture.whenStable();
      expect(surface()).toBeNull();
      expect(document.activeElement).toBe(trigger);
    }
    expect(keydown).not.toHaveBeenCalled();
    document.body.removeEventListener('keydown', keydown);
  });

  it('leaves the keys of an IME composition alone', async () => {
    const { host, get, click, trigger } = await setup({});
    await click(trigger);
    press(get('one'), 'Escape', { isComposing: true });
    press(get('two'), 'Tab', { isComposing: true });
    expect(host.open()).toBe(true);
  });

  it('closes on outside clicks, keeping the focus the user moved', async () => {
    const { host, get, click, trigger } = await setup({});
    await click(trigger);
    await click(get('one'));
    expect(host.open()).toBe(true);
    get('before').focus();
    await click(get('before'));
    expect(host.open()).toBe(false);
    expect(document.activeElement).toBe(get('before'));
  });

  it('continues the tab order at the trigger without trapFocus', async () => {
    const { fixture, host, get, click, trigger } = await setup({});
    await click(trigger);

    expect(press(get('one'), 'Tab', { shiftKey: true }).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(trigger);
    expect(press(trigger, 'Tab').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(get('one'));

    expect(press(get('one'), 'Tab').defaultPrevented).toBe(false);
    expect(host.open()).toBe(true);
    // The browser moves on from the trigger, to which the focus was returned.
    expect(press(get('two'), 'Tab').defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(trigger);
    await fixture.whenStable();
    expect(host.open()).toBe(false);
  });

  it('is a modal dialog with a focus trap when trapFocus is set', async () => {
    const { get, click, trigger } = await setup({ trapFocus: true });
    await click(trigger);
    expect(surface()!.getAttribute('role')).toBe('dialog');
    expect(surface()!.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement).toBe(get('one'));

    const [start, end] = document.querySelectorAll<HTMLElement>('.cdk-focus-trap-anchor');
    end.focus();
    expect(document.activeElement).toBe(get('one'));
    start.focus();
    expect(document.activeElement).toBe(get('two'));
    expect(press(get('two'), 'Tab').defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(get('two'));

    await click(trigger);
    expect(document.querySelector('.cdk-focus-trap-anchor')).toBeNull();
  });

  it('returns the focus after trapFocus has changed while it was open', async () => {
    const { fixture, host, get, click, trigger } = await setup({});
    await click(trigger);
    expect(document.activeElement).toBe(get('one'));
    host.trapFocus.set(true);
    await fixture.whenStable();
    expect(document.activeElement).toBe(get('one'));
    host.open.set(false);
    await fixture.whenStable();
    expect(document.activeElement).toBe(trigger);
  });

  it('opens on hover without taking the focus, and closes after a delay', async () => {
    const { fixture, host, get, trigger } = await setup({ openOnHover: true });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const mouse = (el: Element, type: 'enter' | 'leave') => {
      el.dispatchEvent(new MouseEvent(`mouse${type}`));
      fixture.detectChanges();
    };
    get('before').focus();
    mouse(trigger, 'enter');
    expect(surface()).not.toBeNull();
    expect(document.activeElement).toBe(get('before'));

    mouse(trigger, 'leave');
    vi.advanceTimersByTime(400);
    mouse(surface()!, 'enter');
    vi.advanceTimersByTime(1000);
    expect(host.open()).toBe(true);
    mouse(surface()!, 'leave');
    vi.advanceTimersByTime(500);
    fixture.detectChanges();
    expect(surface()).toBeNull();
    expect(document.activeElement).toBe(get('before'));
  });

  describe('with other overlays', () => {
    @Component({
      imports: [
        FuiDialog,
        FuiDialogSurface,
        FuiDropdown,
        FuiOption,
        FuiPopover,
        FuiPopoverSurface,
        FuiPopoverTrigger,
      ],
      template: `
        <input id="other" />
        <fui-dialog [modalType]="modalType()" [(open)]="before">
          <ng-template fuiDialogSurface aria-label="Before"><button>Close</button></ng-template>
        </fui-dialog>
        <fui-popover [openOnHover]="openOnHover()" [(open)]="open">
          <button id="trigger" type="button" fuiPopoverTrigger>Open</button>
          <ng-template fuiPopoverSurface aria-label="Details">
            <button id="opener" type="button">Opener</button>
            <fui-dropdown id="child" aria-label="Child">
              <fui-option value="a">A</fui-option>
            </fui-dropdown>
          </ng-template>
        </fui-popover>
        <fui-dialog [modalType]="modalType()" [(open)]="after">
          <ng-template fuiDialogSurface aria-label="After"><button>Close</button></ng-template>
        </fui-dialog>
        <fui-dropdown id="unrelated" aria-label="Unrelated">
          <fui-option value="a">A</fui-option>
        </fui-dropdown>
      `,
    })
    class OverlaysHost {
      readonly openOnHover = signal(false);
      readonly modalType = signal<FuiModalType>('modal');
      readonly open = signal(false);
      readonly before = signal(false);
      readonly after = signal(false);
    }

    async function setupOverlays() {
      vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
      const fixture = TestBed.createComponent(OverlaysHost);
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();
      const get = (id: string) => document.getElementById(id)!;
      return { fixture, host: fixture.componentInstance, get };
    }

    async function setupHover() {
      const { fixture, host, get } = await setupOverlays();
      host.openOnHover.set(true);
      await fixture.whenStable();
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const run = (action: () => void) => {
        action();
        fixture.detectChanges();
      };
      const mouse = (el: Element, type: 'enter' | 'leave') =>
        run(() => el.dispatchEvent(new MouseEvent(`mouse${type}`)));
      const wait = (ms: number) => run(() => vi.advanceTimersByTime(ms));
      const key = (id: string, name: string) => run(() => press(get(id), name));
      const listboxes = () => document.querySelectorAll('.fui-listbox').length;
      mouse(get('trigger'), 'enter');
      return { host, get, mouse, wait, key, listboxes };
    }

    it('hovered: stays open while an overlay of its content is open', async () => {
      const { host, get, mouse, wait, key, listboxes } = await setupHover();
      key('child', 'ArrowDown');
      mouse(surface()!, 'leave');
      wait(5000);
      expect([host.open(), listboxes()]).toEqual([true, 1]);
      key('child', 'Escape');
      wait(499);
      expect([host.open(), listboxes()]).toEqual([true, 0]);
      wait(1);
      expect(host.open()).toBe(false);

      // The pointer has come back in the meantime.
      mouse(get('trigger'), 'enter');
      key('child', 'ArrowDown');
      mouse(surface()!, 'leave');
      wait(1000);
      mouse(surface()!, 'enter');
      key('child', 'Escape');
      wait(5000);
      expect(host.open()).toBe(true);
    });

    it('hovered: closes while an unrelated overlay is open', async () => {
      const { host, mouse, wait, key, listboxes } = await setupHover();
      key('unrelated', 'ArrowDown');
      mouse(surface()!, 'leave');
      wait(500);
      expect([host.open(), listboxes()]).toEqual([false, 1]);
    });

    describe.each(['before', 'after'] as const)('and an independent dialog %s it', (dialog) => {
      async function openBoth(modalType: FuiModalType) {
        const { fixture, host, get } = await setupOverlays();
        host.modalType.set(modalType);
        get('trigger').click();
        await fixture.whenStable();
        get('opener').focus();
        host[dialog].set(true);
        await fixture.whenStable();
        expect(document.activeElement!.closest('.fui-dialog-surface')).not.toBeNull();
        return { fixture, host, get };
      }

      it.each([
        ['together', false],
        ['one after the other', true],
      ])('returns the focus to the trigger when they close %s', async (_, separately) => {
        const { fixture, host, get } = await openBoth('modal');
        host.open.set(false);
        if (separately) {
          await fixture.whenStable();
          expect(document.activeElement!.closest('.fui-dialog-surface')).not.toBeNull();
        }
        host[dialog].set(false);
        await fixture.whenStable();
        expect(document.activeElement).toBe(get('trigger'));
      });

      it('returns the focus to the trigger when the dialog replaces it', async () => {
        const { fixture, host, get } = await setupOverlays();
        get('trigger').click();
        await fixture.whenStable();
        get('opener').focus();
        host.open.set(false);
        host[dialog].set(true);
        await fixture.whenStable();
        expect(document.activeElement!.closest('.fui-dialog-surface')).not.toBeNull();
        host[dialog].set(false);
        await fixture.whenStable();
        expect(document.activeElement).toBe(get('trigger'));
      });

      it('keeps the focus that the user moved', async () => {
        const { fixture, host, get } = await openBoth('non-modal');
        get('other').focus();
        host.open.set(false);
        host[dialog].set(false);
        await fixture.whenStable();
        expect(document.activeElement).toBe(get('other'));
      });
    });
  });

  it('opens on the context menu instead of clicks with openOnContext', async () => {
    const { fixture, host, click, trigger } = await setup({ openOnContext: true });
    await click(trigger);
    expect(host.open()).toBe(false);
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    trigger.dispatchEvent(event);
    await fixture.whenStable();
    expect(event.defaultPrevented).toBe(true);
    expect(surface()).not.toBeNull();
  });

  it('can be controlled and positioned at another element without a trigger', async () => {
    @Component({
      imports: [FuiPopover, FuiPopoverSurface],
      template: `
        <span #anchor>Anchor</span>
        <fui-popover [target]="anchor" [open]="open()">
          <ng-template fuiPopoverSurface>Text</ng-template>
        </fui-popover>
      `,
    })
    class ControlledHost {
      readonly open = signal(true);
    }
    const fixture = TestBed.createComponent(ControlledHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    expect(surface()!.textContent).toContain('Text');
    fixture.componentInstance.open.set(false);
    await fixture.whenStable();
    expect(surface()).toBeNull();
  });

  it('hides the arrow with coverTarget', async () => {
    const { fixture, host, click, trigger } = await setup({});
    host.coverTarget.set(true);
    await click(trigger);
    // The surface slides in from this side.
    expect(surface()!.dataset['fuiSide']).toMatch(/^(above|below)$/);
    expect(surface()!.querySelector('.fui-arrow')).toBeNull();
    host.coverTarget.set(false);
    await fixture.whenStable();
    expect(surface()!.querySelector('.fui-arrow')).not.toBeNull();
  });

  describe('inline', () => {
    // jsdom has no Popover API.
    beforeEach(() => {
      HTMLElement.prototype.showPopover = () => {};
    });
    afterEach(() => {
      delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
    });

    it('renders the surface after the trigger, with the theme and dir', async () => {
      const { get, click, trigger } = await setup({ inline: true });
      await click(trigger);
      expect(trigger.closest('fui-popover')!.contains(surface())).toBe(true);
      expect(
        trigger.compareDocumentPosition(surface()!) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(surface()!.closest('.cdk-overlay-pane')!.getAttribute('dir')).toBe('rtl');
      expect(document.activeElement).toBe(get('one'));
    });

    it('closes with Escape and outside clicks, but not with clicks inside', async () => {
      const { fixture, host, get, click, trigger } = await setup({ inline: true });
      await click(trigger);
      await click(get('one'));
      expect(host.open()).toBe(true);
      expect(press(get('one'), 'Escape').defaultPrevented).toBe(true);
      await fixture.whenStable();
      expect(surface()).toBeNull();
      expect(document.activeElement).toBe(trigger);

      await click(trigger);
      await click(get('before'));
      expect(host.open()).toBe(false);
    });

    it('leaves the tab order after the surface to the browser', async () => {
      const { fixture, host, get, click, trigger } = await setup({ inline: true });
      await click(trigger);
      get('two').focus();
      expect(press(get('two'), 'Tab').defaultPrevented).toBe(false);
      // The browser moves on from here, not from the trigger that the surface follows.
      expect(document.activeElement).toBe(get('two'));
      get('before').focus();
      await fixture.whenStable();
      expect(host.open()).toBe(false);
      expect(document.activeElement).toBe(get('before'));
    });

    it('keeps the focus in the surface with trapFocus', async () => {
      const { get, click, trigger } = await setup({ inline: true, trapFocus: true });
      await click(trigger);
      expect(surface()!.getAttribute('aria-modal')).toBe('true');
      const [start, end] = document.querySelectorAll<HTMLElement>('.cdk-focus-trap-anchor');
      end.focus();
      expect(document.activeElement).toBe(get('one'));
      start.focus();
      expect(document.activeElement).toBe(get('two'));
      await click(trigger);
      expect(document.activeElement).toBe(trigger);
    });
  });

  it('propagates the subtree theme and dir', async () => {
    const { fixture, click, trigger } = await setup({});
    await click(trigger);
    const pane = surface()!.closest('.cdk-overlay-pane')!;
    const scope = (fixture.nativeElement as HTMLElement)
      .querySelector('fui-fluent-provider')!
      .getAttribute('data-fui-theme-scope');
    expect(scope).toBeTruthy();
    expect(pane.getAttribute('data-fui-theme-scope')).toBe(scope);
    expect(pane.getAttribute('dir')).toBe('rtl');
  });

  it('closes an enclosing dialog from a fuiDialogTrigger placed inside a popover', async () => {
    vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
    @Component({
      imports: [
        FuiDialog,
        FuiDialogSurface,
        FuiDialogTrigger,
        FuiPopover,
        FuiPopoverSurface,
        FuiPopoverTrigger,
      ],
      template: `
        <fui-dialog [(open)]="dialog">
          <button id="open-dialog" type="button" fuiDialogTrigger>Open</button>
          <ng-template fuiDialogSurface aria-label="Dialog">
            <fui-popover [(open)]="popover">
              <button id="open-popover" type="button" fuiPopoverTrigger>Popover</button>
              <ng-template fuiPopoverSurface aria-label="Popover">
                <button id="close-from-popover" type="button" fuiDialogTrigger>Close</button>
              </ng-template>
            </fui-popover>
          </ng-template>
        </fui-dialog>
      `,
    })
    class DialogTriggerInPopoverHost {
      readonly dialog = signal(false);
      readonly popover = signal(false);
    }

    const fixture = TestBed.createComponent(DialogTriggerInPopoverHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    try {
      document.getElementById('open-dialog')!.click();
      await fixture.whenStable();
      expect(fixture.componentInstance.dialog()).toBe(true);

      document.getElementById('open-popover')!.click();
      await fixture.whenStable();
      document.getElementById('close-from-popover')!.click();
      await fixture.whenStable();
      expect(fixture.componentInstance.dialog()).toBe(false);
    } finally {
      fixture.nativeElement.remove();
    }
  });

  it('updates overlay position when positioning or coverTarget changes while open', async () => {
    vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
    @Component({
      imports: [FuiPopover, FuiPopoverSurface, FuiPopoverTrigger],
      template: `
        <fui-popover [positioning]="positioning()" [coverTarget]="coverTarget()" [(open)]="open">
          <button id="pos-trigger" type="button" fuiPopoverTrigger>Open</button>
          <ng-template fuiPopoverSurface aria-label="Popover">Body</ng-template>
        </fui-popover>
      `,
    })
    class PositioningHost {
      readonly open = signal(true);
      readonly positioning = signal<'above' | 'below'>('above');
      readonly coverTarget = signal(false);
    }

    const fixture = TestBed.createComponent(PositioningHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    try {
      expect(surface()!.dataset['fuiSide']).toBe('above');
      fixture.componentInstance.positioning.set('below');
      await fixture.whenStable();
      expect(surface()!.dataset['fuiSide']).toBe('below');
      fixture.componentInstance.coverTarget.set(true);
      await fixture.whenStable();
      expect(surface()!.dataset['fuiSide']).toBe('below');
    } finally {
      fixture.nativeElement.remove();
    }
  });

  it('resolves focus past a closed kept dialog when closing a popover opened inside it', async () => {
    vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
    @Component({
      imports: [FuiDialog, FuiDialogSurface, FuiPopover, FuiPopoverSurface, FuiPopoverTrigger],
      template: `
        <button id="open-dialog" type="button" (click)="dialog.set(true)">Open</button>
        <fui-dialog [unmountOnClose]="false" [(open)]="dialog">
          <ng-template fuiDialogSurface aria-label="Dialog">
            <fui-popover [(open)]="popover">
              <button id="open-popover" type="button" fuiPopoverTrigger>Popover</button>
              <ng-template fuiPopoverSurface aria-label="Popover">
                <button id="close-dialog" type="button" (click)="dialog.set(false)">
                  Close dialog
                </button>
              </ng-template>
            </fui-popover>
          </ng-template>
        </fui-dialog>
      `,
    })
    class KeptDialogPopoverHost {
      readonly dialog = signal(false);
      readonly popover = signal(false);
    }

    const fixture = TestBed.createComponent(KeptDialogPopoverHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    try {
      const openDialog = document.getElementById('open-dialog')!;
      openDialog.focus();
      openDialog.click();
      await fixture.whenStable();

      document.getElementById('open-popover')!.click();
      await fixture.whenStable();
      const closeDialog = document.getElementById('close-dialog')!;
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
    expect(await renderOnServer(HostComponent)).toContain('aria-expanded="false"');
  });
});
