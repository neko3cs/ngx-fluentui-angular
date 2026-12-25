import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiButton, FuiButtonIcon } from './button';
import { FuiMenuButton, FuiMenuButtonIcon } from './menu-button';
import { FuiSplitButton } from './split-button';

describe('FuiMenuButton and FuiSplitButton', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiButton, FuiButtonIcon, FuiMenuButton, FuiMenuButtonIcon, FuiSplitButton],
    template: `
      <button id="plain" fuiMenuButton type="button" appearance="outline">
        <i fuiButtonIcon></i>Menu
      </button>
      <button id="custom" fuiMenuButton type="button"><i fuiMenuButtonIcon></i>Custom</button>
      <fui-split-button [appearance]="appearance()" size="large" shape="circular">
        <button fuiButton type="button">Save</button>
        <button fuiMenuButton type="button" iconOnly></button>
      </fui-split-button>
      <fui-split-button>
        <button id="own" fuiButton type="button">Save</button>
        <button fuiMenuButton type="button" iconOnly aria-label="More"></button>
      </fui-split-button>
    `,
  })
  class HostComponent {
    readonly appearance = signal<'primary' | 'subtle'>('primary');
  }

  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('MenuButton adds a replaceable chevron to a button', async () => {
    const { el } = await setup();
    const plain = el.querySelector('#plain')!;
    expect(plain.classList).toContain('fui-button--outline');
    expect(plain.querySelector('.fui-button__icon i')).not.toBeNull();
    expect(plain.querySelector('.fui-menu-button__icon svg')).not.toBeNull();
    const custom = el.querySelector('#custom')!;
    expect(custom.querySelector('.fui-menu-button__icon i')).not.toBeNull();
    expect(custom.querySelector('.fui-menu-button__icon svg')).toBeNull();
  });

  it('SplitButton shares its variants and names the menu button', async () => {
    const { fixture, el } = await setup();
    const [first, second] = el.querySelectorAll('fui-split-button');
    const [primary, menu] = first.querySelectorAll('button');
    for (const button of [primary, menu]) {
      for (const name of ['primary', 'large', 'circular']) {
        expect(button.classList).toContain(`fui-button--${name}`);
      }
    }
    expect(primary.id).not.toBe('');
    expect(menu.getAttribute('aria-labelledby')).toBe(primary.id);
    expect(second.querySelectorAll('button')[1].hasAttribute('aria-labelledby')).toBe(false);

    fixture.componentInstance.appearance.set('subtle');
    await fixture.whenStable();
    expect(menu.classList).toContain('fui-button--subtle');
    expect(menu.classList).not.toContain('fui-button--primary');
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('fui-menu-button__icon');
  });
});
