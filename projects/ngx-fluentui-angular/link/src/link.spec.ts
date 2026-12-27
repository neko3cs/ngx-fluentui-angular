import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiLink } from './link';

describe('FuiLink', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiLink],
    template: `
      <a
        fuiLink
        href="#target"
        appearance="subtle"
        inline
        [disabled]="disabled()"
        [disabledFocusable]="disabledFocusable()"
        (click)="onClick($event)"
        >Docs</a
      >
      <button fuiLink type="button" [disabled]="disabled()" (click)="onClick($event)">Do</button>
    `,
  })
  class HostComponent {
    readonly disabled = signal(false);
    readonly disabledFocusable = signal(false);
    readonly clicks = signal(0);
    onClick(event: Event): void {
      event.preventDefault();
      this.clicks.update((n) => n + 1);
    }
  }

  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      host: fixture.componentInstance,
      anchor: el.querySelector('a')!,
      button: el.querySelector('button')!,
    };
  }

  it('ネイティブのリンクとボタンにバリアントクラスを適用して描画すること', async () => {
    const { host, anchor, button } = await setup();
    expect(anchor.getAttribute('href')).toBe('#target');
    expect(anchor.hasAttribute('role')).toBe(false);
    expect([...anchor.classList]).toEqual(['fui-link', 'fui-link--subtle', 'fui-link--inline']);

    anchor.click();
    button.click();
    expect(host.clicks()).toBe(2);
  });

  it('disabled 時に href を除去してクリックを無効化すること', async () => {
    const { fixture, host, anchor, button } = await setup();
    host.disabled.set(true);
    await fixture.whenStable();

    expect(anchor.hasAttribute('href')).toBe(false);
    expect(anchor.getAttribute('role')).toBe('link');
    expect(anchor.getAttribute('aria-disabled')).toBe('true');
    expect(anchor.getAttribute('tabindex')).toBe('-1');
    expect(button.disabled).toBe(true);
    anchor.click();
    button.click();
    expect(host.clicks()).toBe(0);
  });

  it('disabledFocusable 時にタブ移動順を維持すること', async () => {
    const { fixture, host, anchor } = await setup();
    host.disabledFocusable.set(true);
    await fixture.whenStable();

    expect(anchor.getAttribute('tabindex')).toBe('0');
    expect(anchor.getAttribute('aria-disabled')).toBe('true');
    anchor.click();
    expect(host.clicks()).toBe(0);
  });

  it('SSR 環境で正常にレンダリングすること', async () => {
    expect(await renderOnServer(HostComponent)).toContain('href="#target"');
  });
});
