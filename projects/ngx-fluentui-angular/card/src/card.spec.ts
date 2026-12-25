import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { press, renderOnServer } from '../../testing/test-utils';
import {
  FuiCard,
  FuiCardFooter,
  FuiCardFooterAction,
  FuiCardHeader,
  FuiCardHeaderAction,
  FuiCardHeaderDescription,
  FuiCardHeaderImage,
  FuiCardPreview,
} from './card';

describe('FuiCard', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [
      FuiCard,
      FuiCardFooter,
      FuiCardFooterAction,
      FuiCardHeader,
      FuiCardHeaderAction,
      FuiCardHeaderDescription,
      FuiCardHeaderImage,
      FuiCardPreview,
    ],
    template: `
      <fui-card
        appearance="outline"
        size="large"
        orientation="horizontal"
        [interactive]="interactive()"
        [selectable]="selectable()"
        [disabled]="disabled()"
        [(selected)]="selected"
        (click)="clicks.set(clicks() + 1)"
      >
        <fui-card-preview><i></i></fui-card-preview>
        <fui-card-header>
          <i fuiCardHeaderImage></i>Title<span fuiCardHeaderDescription>Text</span>
          <button type="button" fuiCardHeaderAction>More</button>
        </fui-card-header>
        <fui-card-footer>Open<i fuiCardFooterAction></i></fui-card-footer>
      </fui-card>
    `,
  })
  class HostComponent {
    readonly interactive = signal(false);
    readonly selectable = signal(false);
    readonly disabled = signal(false);
    readonly selected = signal(false);
    readonly clicks = signal(0);
  }

  async function setup(state: Partial<Record<'interactive' | 'selectable' | 'disabled', true>>) {
    const fixture = TestBed.createComponent(HostComponent);
    const host = fixture.componentInstance;
    for (const key of Object.keys(state) as (keyof typeof state)[]) {
      host[key].set(true);
    }
    await fixture.whenStable();
    const card = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('fui-card')!;
    return { fixture, host, card };
  }

  it('renders slots and variants without interaction by default', async () => {
    const { card } = await setup({});
    expect(card.getAttribute('role')).toBe('group');
    expect(card.hasAttribute('tabindex')).toBe(false);
    for (const name of ['outline', 'large', 'horizontal']) {
      expect(card.classList).toContain(`fui-card--${name}`);
    }
    expect(card.querySelector('.fui-card-header__image i')).not.toBeNull();
    expect(card.querySelector('.fui-card-header__title')!.textContent!.trim()).toBe('Title');
    expect(card.querySelector('.fui-card-header__description')!.textContent).toBe('Text');
    expect(card.querySelector('.fui-card-header__action button')).not.toBeNull();
    expect(card.querySelector('.fui-card-footer__action i')).not.toBeNull();
  });

  it('interactive cards are focusable and Enter clicks them', async () => {
    const { host, card } = await setup({ interactive: true });
    expect(card.tabIndex).toBe(0);
    press(card, 'Enter');
    expect(host.clicks()).toBe(1);
    // Enter on a nested button belongs to the button.
    press(card.querySelector('button')!, 'Enter');
    expect(host.clicks()).toBe(1);
  });

  it('selectable cards toggle by click or checkbox, but not by nested buttons', async () => {
    const { fixture, host, card } = await setup({ selectable: true });
    const checkbox = card.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    expect(
      card.querySelector(`[id="${checkbox.getAttribute('aria-labelledby')}"]`)!.textContent!.trim(),
    ).toBe('Title');

    card.click();
    await fixture.whenStable();
    expect([host.selected(), checkbox.checked]).toEqual([true, true]);
    expect(card.classList).toContain('fui-card--selected');

    card.querySelector('button')!.click();
    expect(host.selected()).toBe(true);

    press(checkbox, 'Enter');
    await fixture.whenStable();
    expect(host.selected()).toBe(false);
    press(checkbox, 'Enter');
    await fixture.whenStable();
    expect(host.selected()).toBe(true);
    checkbox.click();
    await fixture.whenStable();
    expect(host.selected()).toBe(false);
  });

  it('disabled cards suppress clicks', async () => {
    const { host, card } = await setup({ interactive: true, selectable: true, disabled: true });
    card.click();
    expect([host.clicks(), host.selected()]).toEqual([0, false]);
    expect(card.getAttribute('aria-disabled')).toBe('true');
    expect(card.querySelector('input')!.disabled).toBe(true);
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('fui-card--outline');
  });
});
