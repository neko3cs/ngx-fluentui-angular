import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiToggleButton } from './toggle-button';

describe('FuiToggleButton', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiToggleButton],
    template: `
      <button
        fuiToggleButton
        type="button"
        [(checked)]="on"
        [disabled]="disabled()"
        [disabledFocusable]="disabledFocusable()"
      >
        Bold
      </button>
    `,
  })
  class HostComponent {
    readonly on = signal(false);
    readonly disabled = signal(false);
    readonly disabledFocusable = signal(false);
  }

  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    return { fixture, button, host: fixture.componentInstance };
  }

  it('クリック時、checked 状態と aria-pressed がトグルされる', async () => {
    const { fixture, button, host } = await setup();
    expect(button.getAttribute('aria-pressed')).toBe('false');

    button.click();
    await fixture.whenStable();
    expect(host.on()).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.classList).toContain('fui-toggle-button--checked');

    host.on.set(false);
    await fixture.whenStable();
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it.each(['disabled', 'disabledFocusable'] as const)(
    '%s のとき、クリックしてもトグルされない',
    async (state) => {
      const { fixture, button, host } = await setup();
      host[state].set(true);
      await fixture.whenStable();

      button.click();
      button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      await fixture.whenStable();

      expect(host.on()).toBe(false);
      expect(button.getAttribute('aria-pressed')).toBe('false');
      expect(button.disabled).toBe(state === 'disabled');
    },
  );

  it('SSR 実行時、エラーなく描画される', async () => {
    expect(await renderOnServer(HostComponent)).toContain('aria-pressed="false"');
  });
});
