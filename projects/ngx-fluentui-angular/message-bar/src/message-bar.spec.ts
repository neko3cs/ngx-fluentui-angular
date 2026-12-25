import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FuiAnnouncer } from '@neko3cs/ngx-fluentui-angular/core';
import { renderOnServer } from '../../testing/test-utils';
import {
  FuiMessageBar,
  FuiMessageBarActions,
  FuiMessageBarBody,
  FuiMessageBarContainerAction,
  FuiMessageBarGroup,
  FuiMessageBarIcon,
  type FuiMessageBarIntent,
  type FuiMessageBarLayout,
  type FuiMessageBarPoliteness,
  FuiMessageBarTitle,
} from './message-bar';

describe('FuiMessageBar', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [
      FuiMessageBar,
      FuiMessageBarActions,
      FuiMessageBarBody,
      FuiMessageBarContainerAction,
      FuiMessageBarTitle,
    ],
    template: `
      <fui-message-bar
        shape="square"
        [intent]="intent()"
        [layout]="layout()"
        [politeness]="politeness()"
      >
        <fui-message-bar-body>
          <fui-message-bar-title>Update</fui-message-bar-title>Version 2 is ready.
        </fui-message-bar-body>
        <fui-message-bar-actions>
          <button type="button">Install</button>
          <button type="button" fuiMessageBarContainerAction aria-label="Dismiss"></button>
        </fui-message-bar-actions>
      </fui-message-bar>
    `,
  })
  class HostComponent {
    readonly intent = signal<FuiMessageBarIntent>('info');
    readonly layout = signal<FuiMessageBarLayout>('auto');
    readonly politeness = signal<FuiMessageBarPoliteness | undefined>(undefined);
  }

  async function setup() {
    const announce = vi.spyOn(TestBed.inject(FuiAnnouncer), 'announce');
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const bar = (fixture.nativeElement as HTMLElement).querySelector('fui-message-bar')!;
    const lastAnnouncement = () => {
      const [message, politeness] = announce.mock.lastCall!;
      return [message.replace(/\s+/g, ' '), politeness];
    };
    return { fixture, host: fixture.componentInstance, bar, announce, lastAnnouncement };
  }

  afterEach(() => vi.unstubAllGlobals());

  it('is a group named by its title, with actions in their slots', async () => {
    const { bar } = await setup();
    expect(bar.getAttribute('role')).toBe('group');
    const id = bar.getAttribute('aria-labelledby');
    expect(bar.querySelector(`[id="${id}"]`)!.textContent).toBe('Update');
    expect(bar.classList).toContain('fui-message-bar--square');
    expect(bar.querySelector('.fui-message-bar__icon')!.getAttribute('aria-hidden')).toBe('true');
    expect(bar.querySelector('.fui-message-bar-actions__secondary button')!.textContent).toBe(
      'Install',
    );
    expect(
      bar.querySelector('.fui-message-bar-actions__container button')!.getAttribute('aria-label'),
    ).toBe('Dismiss');
  });

  it('announces its text with the politeness of the intent', async () => {
    const { fixture, host, bar, announce, lastAnnouncement } = await setup();
    expect(announce).toHaveBeenCalledTimes(1);
    expect(lastAnnouncement()).toEqual(['UpdateVersion 2 is ready., Install', 'polite']);

    for (const intent of ['success', 'warning', 'error'] as const) {
      host.intent.set(intent);
      await fixture.whenStable();
      expect(bar.classList).toContain(`fui-message-bar--${intent}`);
      expect(lastAnnouncement()[1]).toBe('assertive');
    }

    host.politeness.set('polite');
    await fixture.whenStable();
    expect(lastAnnouncement()[1]).toBe('polite');
  });

  it('switches to multiline when the content overflows, and back', async () => {
    let resize = () => {};
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe(): void {}
        disconnect(): void {}
      },
    );
    const { fixture, host, bar } = await setup();
    const isMultilineAt = async (width: number, scrollWidth: number) => {
      Object.defineProperty(bar, 'offsetWidth', { value: width, configurable: true });
      Object.defineProperty(bar, 'scrollWidth', { value: scrollWidth, configurable: true });
      resize();
      await fixture.whenStable();
      return bar.classList.contains('fui-message-bar--multiline');
    };

    expect(await isMultilineAt(500, 500)).toBe(false);
    expect(await isMultilineAt(300, 400)).toBe(true);
    // Wrapped content fits, but must not go back before one line fits.
    expect(await isMultilineAt(350, 350)).toBe(true);
    expect(await isMultilineAt(400, 400)).toBe(false);

    host.layout.set('multiline');
    await fixture.whenStable();
    expect(bar.classList).toContain('fui-message-bar--multiline');
    host.layout.set('singleline');
    expect(await isMultilineAt(300, 400)).toBe(false);
  });

  it('supports a custom icon and removal from a group', async () => {
    @Component({
      imports: [FuiMessageBar, FuiMessageBarBody, FuiMessageBarGroup, FuiMessageBarIcon],
      template: `
        <fui-message-bar-group animate="both">
          @for (item of items(); track item) {
            <fui-message-bar>
              <i fuiMessageBarIcon></i><fui-message-bar-body>{{ item }}</fui-message-bar-body>
            </fui-message-bar>
          }
        </fui-message-bar-group>
      `,
    })
    class GroupHost {
      readonly items = signal(['a', 'b']);
    }
    const fixture = TestBed.createComponent(GroupHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const text = () =>
      [...el.querySelectorAll('fui-message-bar')].map((b) => b.textContent!.trim());
    expect(text()).toEqual(['a', 'b']);
    expect(el.querySelector('.fui-message-bar__icon i')).not.toBeNull();
    expect(el.querySelector('.fui-message-bar__icon svg')).toBeNull();
    expect(el.querySelector('fui-message-bar')!.hasAttribute('aria-labelledby')).toBe(false);

    fixture.componentInstance.items.set(['b']);
    await fixture.whenStable();
    expect(text()).toEqual(['b']);
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('Version 2 is ready.');
  });
});
