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

  it('renders native links and buttons with variants', async () => {
    const { host, anchor, button } = await setup();
    expect(anchor.getAttribute('href')).toBe('#target');
    expect(anchor.hasAttribute('role')).toBe(false);
    expect([...anchor.classList]).toEqual(['fui-link', 'fui-link--subtle', 'fui-link--inline']);

    anchor.click();
    button.click();
    expect(host.clicks()).toBe(2);
  });

  it('removes href and blocks clicks when disabled', async () => {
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

  it('stays in the tab order with disabledFocusable', async () => {
    const { fixture, host, anchor } = await setup();
    host.disabledFocusable.set(true);
    await fixture.whenStable();

    expect(anchor.getAttribute('tabindex')).toBe('0');
    expect(anchor.getAttribute('aria-disabled')).toBe('true');
    anchor.click();
    expect(host.clicks()).toBe(0);
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('href="#target"');
  });
});
