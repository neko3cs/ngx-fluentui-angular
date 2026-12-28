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

  it('MenuButton 描画時、差し替え可能なシェブロンアイコンがボタンに追加される', async () => {
    const { el } = await setup();
    const plain = el.querySelector('#plain')!;
    expect(plain.classList).toContain('fui-button--outline');
    expect(plain.querySelector('.fui-button__icon i')).not.toBeNull();
    expect(plain.querySelector('.fui-menu-button__icon svg')).not.toBeNull();
    const custom = el.querySelector('#custom')!;
    expect(custom.querySelector('.fui-menu-button__icon i')).not.toBeNull();
    expect(custom.querySelector('.fui-menu-button__icon svg')).toBeNull();
  });

  it('SplitButton 描画時、バリエーションが共有されメニューボタンにアクセシブル名が設定される', async () => {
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

  it('SplitButton の disabled と disabledFocusable が両方のボタンに伝播し操作を抑止する', async () => {
    @Component({
      imports: [FuiButton, FuiMenuButton, FuiSplitButton],
      template: `
        <fui-split-button [disabled]="disabled()" [disabledFocusable]="disabledFocusable()">
          <button id="primary" fuiButton type="button" (click)="clicks.set(clicks() + 1)">
            Save
          </button>
          <button
            id="menu"
            fuiMenuButton
            type="button"
            iconOnly
            (click)="clicks.set(clicks() + 1)"
          ></button>
        </fui-split-button>
      `,
    })
    class DisabledSplitHost {
      readonly disabled = signal(true);
      readonly disabledFocusable = signal(false);
      readonly clicks = signal(0);
    }

    const fixture = TestBed.createComponent(DisabledSplitHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const primary = el.querySelector<HTMLButtonElement>('#primary')!;
    const menu = el.querySelector<HTMLButtonElement>('#menu')!;

    for (const btn of [primary, menu]) {
      expect(btn.disabled).toBe(true);
      expect(btn.classList).toContain('fui-button--disabled');
      btn.click();
    }
    expect(fixture.componentInstance.clicks()).toBe(0);

    fixture.componentInstance.disabled.set(false);
    fixture.componentInstance.disabledFocusable.set(true);
    await fixture.whenStable();
    for (const btn of [primary, menu]) {
      expect(btn.disabled).toBe(false);
      expect(btn.getAttribute('aria-disabled')).toBe('true');
      expect(btn.classList).toContain('fui-button--disabled');
      btn.click();
    }
    expect(fixture.componentInstance.clicks()).toBe(0);

    fixture.componentInstance.disabledFocusable.set(false);
    await fixture.whenStable();
    for (const btn of [primary, menu]) {
      expect(btn.disabled).toBe(false);
      expect(btn.hasAttribute('aria-disabled')).toBe(false);
      expect(btn.classList).not.toContain('fui-button--disabled');
      btn.click();
    }
    expect(fixture.componentInstance.clicks()).toBe(2);
  });

  it('SSR 実行時、エラーなく描画される', async () => {
    expect(await renderOnServer(HostComponent)).toContain('fui-menu-button__icon');
  });
});
