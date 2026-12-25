import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiBadge, FuiBadgeIcon, FuiCounterBadge } from './badge';
import { FuiPresenceBadge, type FuiPresenceStatus } from './presence-badge';

describe('badges', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiBadge, FuiBadgeIcon, FuiCounterBadge, FuiPresenceBadge],
    template: `
      <fui-badge appearance="tint" color="danger" shape="rounded" size="large" iconPosition="after">
        <i fuiBadgeIcon></i>New
      </fui-badge>
      <fui-counter-badge [count]="count()" [showZero]="showZero()" [dot]="dot()" />
      <fui-presence-badge [status]="status()" [outOfOffice]="outOfOffice()" size="small" />
      <fui-presence-badge status="busy" aria-label="取り込み中" />
    `,
  })
  class HostComponent {
    readonly count = signal(5);
    readonly showZero = signal(false);
    readonly dot = signal(false);
    readonly status = signal<FuiPresenceStatus>('available');
    readonly outOfOffice = signal(false);
  }

  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, host: fixture.componentInstance, el };
  }

  it('renders Badge variants with its icon slot', async () => {
    const { el } = await setup();
    const badge = el.querySelector('fui-badge')!;
    for (const name of ['tint', 'tint-danger', 'rounded', 'large', 'icon-after']) {
      expect(badge.classList).toContain(`fui-badge--${name}`);
    }
    expect(badge.querySelector('.fui-badge__icon i')).not.toBeNull();
    expect(badge.textContent).toContain('New');
  });

  it('CounterBadge caps large numbers, hides zero and supports dot', async () => {
    const { fixture, host, el } = await setup();
    const badge = el.querySelector('fui-counter-badge')!;
    expect(badge.textContent!.trim()).toBe('5');

    host.count.set(100);
    await fixture.whenStable();
    expect(badge.textContent!.trim()).toBe('99+');

    host.count.set(0);
    await fixture.whenStable();
    expect(badge.hasAttribute('hidden')).toBe(true);

    host.showZero.set(true);
    await fixture.whenStable();
    expect(badge.hasAttribute('hidden')).toBe(false);
    expect(badge.textContent!.trim()).toBe('0');

    host.dot.set(true);
    await fixture.whenStable();
    expect(badge.textContent!.trim()).toBe('');
    expect(badge.classList).toContain('fui-badge--dot');
  });

  it('PresenceBadge exposes the status as an image label', async () => {
    const { fixture, host, el } = await setup();
    const [badge, custom] = el.querySelectorAll('fui-presence-badge');
    expect(badge.getAttribute('role')).toBe('img');
    expect(badge.getAttribute('aria-label')).toBe('available');
    expect(custom.getAttribute('aria-label')).toBe('取り込み中');

    host.status.set('do-not-disturb');
    host.outOfOffice.set(true);
    await fixture.whenStable();
    expect(badge.getAttribute('aria-label')).toBe('do not disturb out of office');
    expect(badge.classList).toContain('fui-presence-badge--busy');

    host.status.set('away');
    await fixture.whenStable();
    expect(badge.classList).toContain('fui-presence-badge--out-of-office');

    host.status.set('out-of-office');
    await fixture.whenStable();
    expect(badge.getAttribute('aria-label')).toBe('out of office');
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('aria-label="available"');
  });
});
