import { InteractivityChecker } from '@angular/cdk/a11y';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { press, renderOnServer } from '../../testing/test-utils';
import type { FuiAvatarSize } from './avatar';
import { FuiAvatarGroup, FuiAvatarGroupItem, type FuiAvatarGroupLayout } from './avatar-group';
import { FuiAvatarGroupPopover, type FuiAvatarGroupPopoverIndicator } from './avatar-group-popover';

describe('FuiAvatarGroupPopover', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiAvatarGroup, FuiAvatarGroupItem, FuiAvatarGroupPopover],
    template: `
      <fui-avatar-group aria-label="Members" [layout]="layout()" [size]="size()">
        <fui-avatar-group-item name="Ann Bee" />
        <fui-avatar-group-popover [indicator]="indicator()" [count]="count()" [(open)]="open">
          @for (name of names(); track name) {
            <fui-avatar-group-item [name]="name" />
          }
        </fui-avatar-group-popover>
      </fui-avatar-group>
    `,
  })
  class HostComponent {
    readonly layout = signal<FuiAvatarGroupLayout>('spread');
    readonly size = signal<FuiAvatarSize>(32);
    readonly indicator = signal<FuiAvatarGroupPopoverIndicator | undefined>(undefined);
    readonly count = signal<number | undefined>(undefined);
    readonly names = signal(['Cid Dee', 'Eve Fox']);
    readonly open = signal(false);
  }

  async function setup() {
    // JSDOM has no layout, so the CDK would consider every element invisible.
    vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    const list = () => document.querySelector<HTMLElement>('[role="list"]');
    return { fixture, host: fixture.componentInstance, trigger, list };
  }

  afterEach(() => {
    TestBed.resetTestingModule();
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  it('shows the number of items, a given count or an icon', async () => {
    const { fixture, host, trigger } = await setup();
    const content = async () => {
      await fixture.whenStable();
      return trigger.querySelector('svg') ? 'icon' : trigger.textContent!.trim();
    };
    expect(await content()).toBe('+2');
    host.names.update((names) => [...names, 'Gus Hay']);
    expect(await content()).toBe('+3');
    host.count.set(99);
    expect(await content()).toBe('+99');
    host.count.set(100);
    expect(await content()).toBe('99+');

    host.size.set(20);
    expect(await content()).toBe('icon');
    host.indicator.set('count');
    expect(await content()).toBe('99+');
    host.size.set(24);
    host.indicator.set(undefined);
    expect(await content()).toBe('99+');
    host.indicator.set('icon');
    expect(await content()).toBe('icon');
    host.layout.set('pie');
    expect(await content()).toBe('');
  });

  it('lists the items with their names in a modal popover', async () => {
    const { fixture, host, trigger, list } = await setup();
    expect(trigger.getAttribute('aria-label')).toBe('View more people.');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(list()).toBeNull();

    trigger.focus();
    trigger.click();
    await fixture.whenStable();
    expect(host.open()).toBe(true);
    const surface = list()!.closest('[role="dialog"]')!;
    expect(surface.getAttribute('aria-label')).toBe('Overflow');
    expect(document.activeElement).toBe(list());

    const items = [...list()!.querySelectorAll<HTMLElement>('[role="listitem"]')];
    expect(
      items.map((item) => [
        item.querySelector('fui-avatar')!.getAttribute('aria-label'),
        item.querySelector('[aria-hidden="true"].fui-avatar-group-item__label')!.textContent,
        item.querySelector<HTMLElement>('fui-avatar')!.style.getPropertyValue('--fui-avatar-size'),
      ]),
    ).toEqual([
      ['Cid Dee', 'Cid Dee', '24px'],
      ['Eve Fox', 'Eve Fox', '24px'],
    ]);

    press(list()!, 'Escape');
    await fixture.whenStable();
    expect([host.open(), list()]).toEqual([false, null]);
    expect(document.activeElement).toBe(trigger);
  });

  it('creates the avatars, which load images, only while it is open', async () => {
    const srcDescriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')!;
    const loadedSrcs: string[] = [];
    Object.defineProperty(HTMLImageElement.prototype, 'src', {
      configurable: true,
      get() {
        return srcDescriptor.get!.call(this);
      },
      set(value: string) {
        loadedSrcs.push(value);
        srcDescriptor.set!.call(this, value);
      },
    });
    try {
      @Component({
        imports: [FuiAvatarGroup, FuiAvatarGroupItem, FuiAvatarGroupPopover],
        template: `
          <fui-avatar-group aria-label="Members">
            <fui-avatar-group-item name="Ann Bee" image="/ann.png" />
            <fui-avatar-group-popover [(open)]="open">
              <fui-avatar-group-item name="Cid Dee" image="/cid.png" />
              <fui-avatar-group-item name="Eve Fox" image="/eve.png" />
            </fui-avatar-group-popover>
          </fui-avatar-group>
        `,
      })
      class ImageHost {
        readonly open = signal(false);
      }

      vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
      const fixture = TestBed.createComponent(ImageHost);
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();
      try {
        expect(loadedSrcs).toEqual(['/ann.png']);
        fixture.componentInstance.open.set(true);
        await fixture.whenStable();
        expect(loadedSrcs).toEqual(['/ann.png', '/cid.png', '/eve.png']);
        fixture.componentInstance.open.set(false);
        await fixture.whenStable();
        expect(document.querySelectorAll('fui-avatar').length).toBe(1);
      } finally {
        fixture.nativeElement.remove();
      }
    } finally {
      Object.defineProperty(HTMLImageElement.prototype, 'src', srcDescriptor);
    }
  });

  it('leaves the items next to it alone', async () => {
    const { fixture } = await setup();
    const item = (fixture.nativeElement as HTMLElement).querySelector('fui-avatar-group-item')!;
    expect(item.hasAttribute('role')).toBe(false);
    expect(item.querySelector('.fui-avatar-group-item__label')).toBeNull();
  });

  it('renders the button on the server', async () => {
    const html = await renderOnServer(HostComponent);
    expect(html).toContain('+2');
    expect(html).not.toContain('role="list"');
  });
});
