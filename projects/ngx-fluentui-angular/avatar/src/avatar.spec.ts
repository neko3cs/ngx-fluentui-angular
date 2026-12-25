import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { FuiPresenceStatus } from '@neko3cs/ngx-fluentui-angular/badge';
import { renderOnServer } from '../../testing/test-utils';
import { FuiAvatar, FuiAvatarIcon } from './avatar';
import { FuiAvatarGroup, FuiAvatarGroupItem, type FuiAvatarGroupLayout } from './avatar-group';
import { AVATAR_COLORS, getColorFor, getInitials } from './avatar-utils';

describe('getInitials', () => {
  it.each([
    ['Katri Athokas', 'KA'],
    ['Mona  Jane Kane', 'MK'],
    ['Cecil Folk (External)', 'CF'],
    ['cher', 'C'],
    ["Élodie O'Neil", 'ÉO'],
    ['555 1234', ''],
    ['山田 太郎', ''],
    ['', ''],
  ])('%s -> "%s"', (name, expected) => {
    expect(getInitials(name, false, false)).toBe(expected);
  });

  it('supports RTL and a single initial', () => {
    expect(getInitials('Katri Athokas', true, false)).toBe('AK');
    expect(getInitials('Katri Athokas', false, true)).toBe('K');
  });
});

describe('FuiAvatar', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiAvatar, FuiAvatarIcon, FuiAvatarGroup, FuiAvatarGroupItem],
    template: `
      <fui-avatar
        name="Katri Athokas"
        color="colorful"
        shape="square"
        active="active"
        [size]="48"
        [image]="image()"
        [presence]="presence()"
      />
      <fui-avatar />
      <fui-avatar name="山田 太郎"><i fuiAvatarIcon></i></fui-avatar>
      <fui-avatar-group aria-label="Members" [layout]="layout()" [size]="24">
        <fui-avatar-group-item name="Ann Bee" /><fui-avatar-group-item name="Cid Dee" />
      </fui-avatar-group>
    `,
  })
  class HostComponent {
    readonly image = signal<string | null>(null);
    readonly presence = signal<FuiPresenceStatus | undefined>(undefined);
    readonly layout = signal<FuiAvatarGroupLayout>('spread');
  }

  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const [avatar, anonymous, japanese] = el.querySelectorAll<HTMLElement>('fui-avatar');
    return { fixture, host: fixture.componentInstance, el, avatar, anonymous, japanese };
  }

  it('shows initials with a stable color and names the avatar', async () => {
    const { fixture, host, avatar } = await setup();
    expect(avatar.textContent!.trim()).toBe('KA');
    expect(avatar.getAttribute('role')).toBe('img');
    expect(avatar.getAttribute('aria-label')).toBe('Katri Athokas');
    expect(avatar.style.getPropertyValue('--fui-avatar-size')).toBe('48px');
    expect(avatar.style.getPropertyValue('--fui-avatar-background')).toMatch(
      /^var\(--colorPalette[A-Z]\w+Background2\)$/,
    );
    expect(avatar.classList).toContain('fui-avatar--ring');
    expect(AVATAR_COLORS).toContain(getColorFor('Katri Athokas'));
    expect(getColorFor('Katri Athokas')).toBe(getColorFor('Katri Athokas'));

    host.presence.set('busy');
    await fixture.whenStable();
    expect(avatar.getAttribute('aria-label')).toBe('Katri Athokas busy');
    expect(avatar.querySelector('fui-presence-badge')!.classList).toContain(
      'fui-presence-badge--small',
    );
  });

  it('falls back from a broken image to the initials, and retries a new image', async () => {
    const { fixture, host, avatar } = await setup();
    host.image.set('broken.png');
    await fixture.whenStable();
    const img = avatar.querySelector('img')!;
    expect(img.getAttribute('src')).toBe('broken.png');
    expect(avatar.textContent!.trim()).toBe('');

    img.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(avatar.querySelector('img')).toBeNull();
    expect(avatar.textContent!.trim()).toBe('KA');

    host.image.set('ok.png');
    await fixture.whenStable();
    expect(avatar.querySelector('img')!.getAttribute('src')).toBe('ok.png');
  });

  it('shows an icon without initials', async () => {
    const { anonymous, japanese } = await setup();
    expect(anonymous.querySelector('.fui-avatar__icon svg')).not.toBeNull();
    expect(anonymous.hasAttribute('role')).toBe(false);
    expect(japanese.querySelector('.fui-avatar__icon i')).not.toBeNull();
    expect(japanese.querySelector('.fui-avatar__icon svg')).toBeNull();
    expect(japanese.getAttribute('aria-label')).toBe('山田 太郎');
  });

  it('groups avatars with a shared size and layout', async () => {
    const { fixture, host, el } = await setup();
    const group = el.querySelector<HTMLElement>('fui-avatar-group')!;
    expect(group.getAttribute('role')).toBe('group');
    expect(group.classList).toContain('fui-avatar-group--spread');
    const items = [...group.querySelectorAll<HTMLElement>('fui-avatar')];
    expect(items.map((item) => item.style.getPropertyValue('--fui-avatar-size'))).toEqual([
      '24px',
      '24px',
    ]);
    expect(group.style.getPropertyValue('--fui-avatar-group-gap')).toBe(
      'var(--spacingHorizontalMNudge)',
    );

    host.layout.set('stack');
    await fixture.whenStable();
    expect(group.classList).toContain('fui-avatar-group--stack');
    expect(group.style.getPropertyValue('--fui-avatar-group-gap')).toContain('-1 *');
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('aria-label="Katri Athokas"');
  });
});
