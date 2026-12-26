import { InteractivityChecker } from '@angular/cdk/a11y';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FuiMenu,
  FuiMenuItem,
  FuiMenuList,
  FuiMenuPopover,
  FuiMenuTrigger,
} from '@neko3cs/ngx-fluentui-angular/menu';
import {
  FuiPopover,
  FuiPopoverSurface,
  FuiPopoverTrigger,
} from '@neko3cs/ngx-fluentui-angular/popover';
import { press, renderOnServer } from '../../testing/test-utils';
import {
  FuiCard,
  FuiCardFloatingAction,
  type FuiCardFocusMode,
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

  describe('focusMode', () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiCard],
      template: `
        <button id="before" type="button">Before</button>
        <fui-card
          id="card"
          [focusMode]="mode()"
          [interactive]="interactive()"
          [selectable]="selectable()"
          [disabled]="disabled()"
          (click)="clicks.set(clicks() + 1)"
        >
          @if (hasButtons()) {
            <button id="first" type="button">First</button>
            <button id="last" type="button">Last</button>
          } @else {
            Text
          }
        </fui-card>
        <button id="after" type="button">After</button>
      `,
    })
    class FocusHost {
      readonly mode = signal<FuiCardFocusMode | undefined>(undefined);
      readonly interactive = signal(false);
      readonly selectable = signal(false);
      readonly disabled = signal(false);
      readonly hasButtons = signal(true);
      readonly clicks = signal(0);
    }

    async function setupFocus(
      mode: FuiCardFocusMode | undefined,
      state: Partial<
        Record<'interactive' | 'selectable' | 'disabled' | 'hasButtons', boolean>
      > = {},
    ) {
      vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
      const fixture = TestBed.createComponent(FocusHost);
      const host = fixture.componentInstance;
      host.mode.set(mode);
      for (const [key, value] of Object.entries(state)) {
        host[key as keyof typeof state].set(value);
      }
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();
      const get = (id: string) => document.getElementById(id)!;
      const pressOn = (id: string, key: string, init?: KeyboardEventInit) => {
        get(id).focus();
        const event = press(get(id), key, init);
        return [document.activeElement!.id, event.defaultPrevented];
      };
      return { fixture, host, get, pressOn };
    }

    afterEach(() => {
      vi.useRealTimers();
      TestBed.resetTestingModule();
    });

    it.each([
      [undefined, {}, null],
      [undefined, { interactive: true }, '0'],
      ['off', { interactive: true }, null],
      ['no-tab', {}, '0'],
      ['tab-exit', {}, '0'],
      ['tab-only', {}, '0'],
      ['tab-only', { selectable: true }, null],
      ['tab-only', { disabled: true }, null],
    ] as const)('%s with %o has tabindex %s', async (mode, state, expected) => {
      const { get } = await setupFocus(mode, state);
      expect(get('card').getAttribute('tabindex')).toBe(expected);
    });

    it.each(['no-tab', 'tab-exit', 'tab-only'] as const)(
      '%s: Enter moves into the card and Escape back',
      async (mode) => {
        const { host, pressOn } = await setupFocus(mode, { interactive: true });
        const keydown = vi.fn();
        document.body.addEventListener('keydown', keydown);
        expect(pressOn('card', 'Enter')).toEqual(['first', true]);
        expect(host.clicks()).toBe(0);
        keydown.mockClear();
        expect(pressOn('last', 'Escape')).toEqual(['card', true]);
        expect(keydown).not.toHaveBeenCalled();
        // Escape on the card belongs to e.g. an enclosing dialog.
        expect(pressOn('card', 'Escape')).toEqual(['card', false]);
        document.body.removeEventListener('keydown', keydown);
      },
    );

    it('Enter clicks an interactive card without elements to move to', async () => {
      const { host, pressOn } = await setupFocus('no-tab', {
        interactive: true,
        hasButtons: false,
      });
      expect(pressOn('card', 'Enter')).toEqual(['card', false]);
      expect(host.clicks()).toBe(1);
    });

    it('Enter with a modifier does not click', async () => {
      const { host, pressOn } = await setupFocus(undefined, { interactive: true });
      for (const init of [
        { ctrlKey: true },
        { altKey: true },
        { shiftKey: true },
        { metaKey: true },
      ]) {
        pressOn('card', 'Enter', init);
      }
      expect(host.clicks()).toBe(0);
      pressOn('card', 'Enter');
      expect(host.clicks()).toBe(1);
    });

    it('leaves the focus alone that a popup of the card moves on Tab, while wrapping at the edge of no-tab', async () => {
      const { get } = await setupFocus('no-tab');
      const popup = document.body.appendChild(document.createElement('button'));
      let target = get('first');
      popup.addEventListener('keydown', () => target.focus());
      popup.focus();
      expect(press(popup, 'Tab').defaultPrevented).toBe(false);
      expect(document.activeElement!.id).toBe('first');

      target = get('last');
      await new Promise((resolve) => setTimeout(resolve));
      popup.focus();
      expect(press(popup, 'Tab').defaultPrevented).toBe(true);
      expect(document.activeElement!.id).toBe('first');
      popup.remove();
    });

    it('no-tab keeps Tab in the card, tab-exit does not', async () => {
      const { fixture, host, pressOn } = await setupFocus('no-tab');
      expect(pressOn('last', 'Tab')).toEqual(['first', true]);
      expect(pressOn('first', 'Tab', { shiftKey: true })).toEqual(['last', true]);
      expect(pressOn('first', 'Tab')).toEqual(['first', false]);
      host.mode.set('tab-exit');
      await fixture.whenStable();
      expect(pressOn('last', 'Tab')).toEqual(['last', false]);
    });

    it.each(['tab-exit', 'tab-only'] as const)(
      '%s: Shift+Tab from the first element skips the card',
      async (mode) => {
        const { get, pressOn } = await setupFocus(mode);
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        expect(pressOn('first', 'Tab', { shiftKey: true })).toEqual(['first', false]);
        expect(get('card').tabIndex).toBe(-1);
        vi.runAllTimers();
        expect(get('card').tabIndex).toBe(0);
        pressOn('last', 'Tab', { shiftKey: true });
        expect(get('card').tabIndex).toBe(0);
        vi.runAllTimers();
      },
    );

    it.each([
      ['no-tab', true, 'card'],
      ['tab-exit', true, 'card'],
      ['tab-only', false, 'card'],
      [undefined, false, 'last'],
    ] as const)('%s: Tab skips the content: %s', async (mode, skips, reached) => {
      const { get, pressOn } = await setupFocus(mode, { interactive: true });
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      // The browser would move the focus to the first element that is not inert.
      pressOn('card', 'Tab');
      expect(get('first').hasAttribute('inert')).toBe(skips);
      vi.runAllTimers();
      expect(get('first').hasAttribute('inert')).toBe(false);

      // Shift+Tab from the element after the card.
      pressOn('after', 'Tab', { shiftKey: true });
      get('last').focus();
      expect(document.activeElement!.id).toBe(reached);
      vi.runAllTimers();

      // Focused by a click or script.
      get('after').focus();
      get('last').focus();
      expect(document.activeElement!.id).toBe('last');
    });
  });

  describe('floatingAction', () => {
    it('is not taken from a nested card, and can be conditional', async () => {
      @Component({
        imports: [FuiCard, FuiCardFloatingAction],
        template: `
          <fui-card selectable>
            @if (hasAction()) {
              <button fuiCardFloatingAction></button>
            }
            <div>
              <fui-card selectable><button fuiCardFloatingAction></button></fui-card>
            </div>
          </fui-card>
        `,
      })
      class NestedHost {
        readonly hasAction = signal(false);
      }
      const fixture = TestBed.createComponent(NestedHost);
      await fixture.whenStable();
      const [outer, inner] = (fixture.nativeElement as HTMLElement).querySelectorAll('fui-card');
      const has = (card: Element, name: string) =>
        [...card.children].some((child) => child.classList.contains(`fui-card__${name}`));
      expect([has(outer, 'checkbox'), has(outer, 'floating-action')]).toEqual([true, false]);
      expect([has(inner, 'checkbox'), has(inner, 'floating-action')]).toEqual([false, true]);
      fixture.componentInstance.hasAction.set(true);
      await fixture.whenStable();
      expect([has(outer, 'checkbox'), has(outer, 'floating-action')]).toEqual([false, true]);
      expect(outer.querySelector(':scope > .fui-card__floating-action > button')).not.toBeNull();
    });

    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiCard, FuiCardFloatingAction],
      template: `
        <fui-card selectable [(selected)]="selected">
          <span fuiCardFloatingAction>
            <i></i>
            <input
              type="checkbox"
              [checked]="selected()"
              (change)="selected.set(!selected()); changes.set(changes() + 1)"
            />
          </span>
          Text
        </fui-card>
      `,
    })
    class FloatingHost {
      readonly selected = signal(false);
      readonly changes = signal(0);
    }

    it('replaces the hidden checkbox and does not toggle the card twice', async () => {
      const fixture = TestBed.createComponent(FloatingHost);
      await fixture.whenStable();
      const host = fixture.componentInstance;
      const card = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('fui-card')!;
      const inputs = card.querySelectorAll('input');
      expect(inputs.length).toBe(1);
      expect(inputs[0].closest('.fui-card__floating-action')).not.toBeNull();

      inputs[0].click();
      await fixture.whenStable();
      expect([host.selected(), host.changes()]).toEqual([true, 1]);
      card.querySelector('i')!.click();
      expect(host.selected()).toBe(true);

      card.click();
      await fixture.whenStable();
      expect([host.selected(), inputs[0].checked, host.changes()]).toEqual([false, false, 1]);
    });

    it('does not borrow a nested card header as the outer checkbox label', async () => {
      @Component({
        imports: [FuiCard, FuiCardHeader],
        template: `
          <fui-card id="outer" selectable>
            <fui-card id="inner" selectable>
              <fui-card-header>Inner title</fui-card-header>
            </fui-card>
          </fui-card>
        `,
      })
      class NestedHeaderHost {}
      const fixture = TestBed.createComponent(NestedHeaderHost);
      await fixture.whenStable();
      const outer = (fixture.nativeElement as HTMLElement).querySelector('#outer')!;
      const inner = (fixture.nativeElement as HTMLElement).querySelector('#inner')!;
      const outerCheckbox = outer.querySelector<HTMLInputElement>(
        ':scope > input[type="checkbox"]',
      )!;
      const innerCheckbox = inner.querySelector<HTMLInputElement>(
        ':scope > input[type="checkbox"]',
      )!;
      expect(outerCheckbox.hasAttribute('aria-labelledby')).toBe(false);
      expect(innerCheckbox.getAttribute('aria-labelledby')).toBeTruthy();
    });

    it('wraps Shift+Tab to a nested no-tab card itself rather than its inner button', async () => {
      vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
      @Component({
        imports: [FuiCard],
        template: `
          <fui-card id="outer" focusMode="no-tab">
            <button id="outer-btn" type="button">Outer</button>
            <fui-card id="inner" focusMode="no-tab">
              <button id="inner-btn" type="button">Inner</button>
            </fui-card>
          </fui-card>
        `,
      })
      class NestedNoTabHost {}
      const fixture = TestBed.createComponent(NestedNoTabHost);
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();
      try {
        const outerBtn = document.getElementById('outer-btn')!;
        outerBtn.focus();
        const event = press(outerBtn, 'Tab', { shiftKey: true });
        expect(event.defaultPrevented).toBe(true);
        expect(document.activeElement!.id).toBe('inner');
      } finally {
        fixture.nativeElement.remove();
      }
    });

    it('handles nested tab-only and tab-exit cards inside a no-tab card', async () => {
      vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
      @Component({
        imports: [FuiCard],
        template: `
          <fui-card id="outer" focusMode="no-tab">
            <button id="outer-btn" type="button">Outer</button>
            <fui-card id="inner" [focusMode]="innerMode()">
              <button id="inner-btn" type="button">Inner</button>
            </fui-card>
          </fui-card>
        `,
      })
      class NestedModesHost {
        readonly innerMode = signal<FuiCardFocusMode>('tab-only');
      }
      const fixture = TestBed.createComponent(NestedModesHost);
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();
      try {
        // tab-only: Tab on the inner card itself lets the browser enter inner-btn.
        const inner = document.getElementById('inner')!;
        inner.focus();
        expect(press(inner, 'Tab').defaultPrevented).toBe(false);

        // tab-only: Tab on inner-btn wraps to outer-btn instead of leaving outer card.
        const innerBtn = document.getElementById('inner-btn')!;
        innerBtn.focus();
        expect(press(innerBtn, 'Tab').defaultPrevented).toBe(true);
        expect(document.activeElement!.id).toBe('outer-btn');

        // tab-exit: Tab on inner-btn also wraps to outer-btn.
        fixture.componentInstance.innerMode.set('tab-exit');
        await fixture.whenStable();
        innerBtn.focus();
        expect(press(innerBtn, 'Tab').defaultPrevented).toBe(true);
        expect(document.activeElement!.id).toBe('outer-btn');
      } finally {
        fixture.nativeElement.remove();
      }
    });

    it('keeps Tab inside a no-tab card when closing a Menu or Popover on the last element', async () => {
      vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
      @Component({
        imports: [
          FuiCard,
          FuiMenu,
          FuiMenuItem,
          FuiMenuList,
          FuiMenuPopover,
          FuiMenuTrigger,
          FuiPopover,
          FuiPopoverSurface,
          FuiPopoverTrigger,
        ],
        template: `
          <fui-card focusMode="no-tab">
            <button id="first" type="button">First</button>
            <fui-menu>
              <button id="menu-trigger" type="button" fuiMenuTrigger>Menu</button>
              <ng-template fuiMenuPopover>
                <fui-menu-list>
                  <fui-menu-item id="menu-item">Item</fui-menu-item>
                </fui-menu-list>
              </ng-template>
            </fui-menu>
          </fui-card>
          <fui-card focusMode="no-tab">
            <button id="pop-first" type="button">First</button>
            <fui-popover>
              <button id="pop-trigger" type="button" fuiPopoverTrigger>Popover</button>
              <ng-template fuiPopoverSurface aria-label="Details">
                <button id="pop-btn" type="button">Inside</button>
              </ng-template>
            </fui-popover>
          </fui-card>
          <button id="after" type="button">After</button>
        `,
      })
      class PopupCardHost {}

      const fixture = TestBed.createComponent(PopupCardHost);
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();
      try {
        document.getElementById('menu-trigger')!.click();
        await fixture.whenStable();
        const menuItem = document.getElementById('menu-item')!;
        expect(document.activeElement).toBe(menuItem);
        const menuTab = press(menuItem, 'Tab');
        await fixture.whenStable();
        expect(menuTab.defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(document.getElementById('first'));

        document.getElementById('pop-trigger')!.click();
        await fixture.whenStable();
        const popBtn = document.getElementById('pop-btn')!;
        expect(document.activeElement).toBe(popBtn);
        const popTab = press(popBtn, 'Tab');
        await fixture.whenStable();
        expect(popTab.defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(document.getElementById('pop-first'));
      } finally {
        fixture.nativeElement.remove();
        document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
      }
    });

    it('renders on the server', async () => {
      expect(await renderOnServer(FloatingHost)).toContain('fui-card__floating-action');
    });
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('fui-card--outline');
  });
});
