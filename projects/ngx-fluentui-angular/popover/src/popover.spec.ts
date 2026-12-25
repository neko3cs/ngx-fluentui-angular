import { InteractivityChecker } from '@angular/cdk/a11y';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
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
    readonly trapFocus = signal(false);
    readonly openOnHover = signal(false);
    readonly openOnContext = signal(false);
  }

  async function setup(
    state: Partial<Record<'trapFocus' | 'openOnHover' | 'openOnContext', true>>,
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

  it('renders the trigger on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('aria-expanded="false"');
  });
});
