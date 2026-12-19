import { Component, PLATFORM_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink } from '@angular/router';
import {
  FuiButton,
  type FuiButtonAppearance,
  FuiButtonIcon,
  type FuiButtonIconPosition,
  type FuiButtonShape,
  type FuiButtonSize,
} from './button';

describe('FuiButton', () => {
  it('renders native button and anchor elements with default classes and preserves native attributes', async () => {
    @Component({
      imports: [FuiButton],
      template: `
        <button fuiButton type="submit" name="save">Save</button>
        <a fuiButton href="/docs">Docs</a>
      `,
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const anchor = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;

    expect(button.classList.contains('fui-button')).toBe(true);
    expect(button.getAttribute('type')).toBe('submit');
    expect(button.getAttribute('name')).toBe('save');
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.getAttribute('aria-disabled')).toBeNull();
    expect(button.textContent?.trim()).toBe('Save');

    expect(anchor.classList.contains('fui-button')).toBe(true);
    expect(anchor.getAttribute('href')).toBe('/docs');
    expect(anchor.getAttribute('aria-disabled')).toBeNull();
    expect(anchor.getAttribute('tabindex')).toBeNull();
    expect(anchor.getAttribute('role')).toBeNull();
    expect(anchor.textContent?.trim()).toBe('Docs');
  });

  it('reactively updates appearance, size, shape, iconPosition, and iconOnly in zoneless mode', async () => {
    @Component({
      imports: [FuiButton, FuiButtonIcon],
      template: `
        <button
          fuiButton
          [appearance]="appearance()"
          [size]="size()"
          [shape]="shape()"
          [iconPosition]="iconPosition()"
          [iconOnly]="iconOnly()"
        >
          <span fuiButtonIcon class="test-icon">*</span>
          Action
        </button>
      `,
    })
    class HostComponent {
      readonly appearance = signal<FuiButtonAppearance>('secondary');
      readonly size = signal<FuiButtonSize>('medium');
      readonly shape = signal<FuiButtonShape>('rounded');
      readonly iconPosition = signal<FuiButtonIconPosition>('before');
      readonly iconOnly = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const iconWrapper = button.querySelector('.fui-button__icon') as HTMLElement;
    expect(iconWrapper.querySelector('.test-icon')).not.toBeNull();
    expect(button.classList.contains('fui-button--primary')).toBe(false);
    expect(button.classList.contains('fui-button--icon-after')).toBe(false);

    fixture.componentInstance.appearance.set('primary');
    fixture.componentInstance.size.set('large');
    fixture.componentInstance.shape.set('circular');
    fixture.componentInstance.iconPosition.set('after');
    fixture.componentInstance.iconOnly.set(true);
    await fixture.whenStable();

    expect(button.classList.contains('fui-button--primary')).toBe(true);
    expect(button.classList.contains('fui-button--large')).toBe(true);
    expect(button.classList.contains('fui-button--circular')).toBe(true);
    expect(button.classList.contains('fui-button--icon-after')).toBe(true);
    expect(button.classList.contains('fui-button--icon-only')).toBe(true);

    fixture.componentInstance.appearance.set('outline');
    fixture.componentInstance.size.set('small');
    fixture.componentInstance.shape.set('square');
    await fixture.whenStable();

    expect(button.classList.contains('fui-button--primary')).toBe(false);
    expect(button.classList.contains('fui-button--outline')).toBe(true);
    expect(button.classList.contains('fui-button--small')).toBe(true);
    expect(button.classList.contains('fui-button--large')).toBe(false);
    expect(button.classList.contains('fui-button--square')).toBe(true);
    expect(button.classList.contains('fui-button--circular')).toBe(false);

    fixture.componentInstance.appearance.set('subtle');
    await fixture.whenStable();
    expect(button.classList.contains('fui-button--subtle')).toBe(true);

    fixture.componentInstance.appearance.set('transparent');
    await fixture.whenStable();
    expect(button.classList.contains('fui-button--transparent')).toBe(true);
  });

  it('sets native disabled attribute on <button> when disabled is true', async () => {
    @Component({
      imports: [FuiButton],
      template: `
        <button fuiButton [disabled]="disabled()" (click)="clicks.set(clicks() + 1)">Submit</button>
      `,
    })
    class HostComponent {
      readonly disabled = signal(true);
      readonly clicks = signal(0);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-disabled')).toBeNull();
    expect(button.classList.contains('fui-button--disabled')).toBe(true);

    button.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.clicks()).toBe(0);

    fixture.componentInstance.disabled.set(false);
    await fixture.whenStable();
    expect(button.disabled).toBe(false);
    expect(button.classList.contains('fui-button--disabled')).toBe(false);

    button.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.clicks()).toBe(1);
  });

  it('keeps <button> focusable with aria-disabled, suppresses click/auxclick/Enter/Space, and re-enables cleanly', async () => {
    @Component({
      imports: [FuiButton],
      template: `
        <button
          fuiButton
          [disabled]="disabled()"
          [disabledFocusable]="disabledFocusable()"
          (click)="clicks.set(clicks() + 1)"
          (auxclick)="auxclicks.set(auxclicks() + 1)"
          (keydown)="keydowns.set(keydowns() + 1)"
        >
          Focusable Disabled
        </button>
      `,
    })
    class HostComponent {
      readonly disabled = signal(false);
      readonly disabledFocusable = signal(true);
      readonly clicks = signal(0);
      readonly auxclicks = signal(0);
      readonly keydowns = signal(0);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.classList.contains('fui-button--disabled')).toBe(true);

    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
    button.dispatchEvent(clickEvent);
    expect(clickEvent.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.clicks()).toBe(0);

    const auxClickEvent = new MouseEvent('auxclick', {
      bubbles: true,
      cancelable: true,
      button: 1,
    });
    button.dispatchEvent(auxClickEvent);
    expect(auxClickEvent.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.auxclicks()).toBe(0);

    const enterEvent = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    });
    button.dispatchEvent(enterEvent);
    expect(enterEvent.defaultPrevented).toBe(true);

    const spaceEvent = new KeyboardEvent('keydown', {
      key: ' ',
      bubbles: true,
      cancelable: true,
    });
    button.dispatchEvent(spaceEvent);
    expect(spaceEvent.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.keydowns()).toBe(0);

    // Navigation keys like Tab must not be prevented
    const tabEvent = new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true,
    });
    button.dispatchEvent(tabEvent);
    expect(tabEvent.defaultPrevented).toBe(false);
    expect(fixture.componentInstance.keydowns()).toBe(1);

    // When both disabled and disabledFocusable are true, disabledFocusable takes precedence
    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-disabled')).toBe('true');

    // Re-enabling must clear aria-disabled and allow clicks again (regression test for SSR hydration)
    fixture.componentInstance.disabled.set(false);
    fixture.componentInstance.disabledFocusable.set(false);
    await fixture.whenStable();
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-disabled')).toBeNull();
    expect(button.classList.contains('fui-button--disabled')).toBe(false);

    button.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.clicks()).toBe(1);
  });

  it('preserves user-specified tabindex, [attr.tabindex], [aria-disabled], and [attr.aria-disabled]', async () => {
    @Component({
      imports: [FuiButton],
      template: `
        <button fuiButton class="static-tab" tabindex="-1">Static Tabindex</button>
        <button fuiButton class="attr-tab" [attr.tabindex]="dynTabIndex()">Attr Tabindex</button>
        <button
          fuiButton
          class="bound-aria"
          [aria-disabled]="boundAriaDisabled()"
          (click)="boundClicks.set(boundClicks() + 1)"
        >
          Bound Aria Disabled
        </button>
        <button
          fuiButton
          class="attr-aria"
          [attr.aria-disabled]="attrAriaDisabled()"
          (click)="attrClicks.set(attrClicks() + 1)"
        >
          Attr Aria Disabled
        </button>
      `,
    })
    class HostComponent {
      readonly dynTabIndex = signal(-1);
      readonly boundAriaDisabled = signal<boolean>(true);
      readonly attrAriaDisabled = signal<'true' | null>('true');
      readonly boundClicks = signal(0);
      readonly attrClicks = signal(0);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const staticTab = fixture.nativeElement.querySelector('.static-tab') as HTMLButtonElement;
    const attrTab = fixture.nativeElement.querySelector('.attr-tab') as HTMLButtonElement;
    const boundAria = fixture.nativeElement.querySelector('.bound-aria') as HTMLButtonElement;
    const attrAria = fixture.nativeElement.querySelector('.attr-aria') as HTMLButtonElement;

    expect(staticTab.getAttribute('tabindex')).toBe('-1');
    expect(attrTab.getAttribute('tabindex')).toBe('-1');

    // [aria-disabled]="true" emits DOM aria-disabled="true", applies disabled class, and blocks clicks
    expect(boundAria.getAttribute('aria-disabled')).toBe('true');
    expect(boundAria.classList.contains('fui-button--disabled')).toBe(true);
    const boundClick = new MouseEvent('click', { bubbles: true, cancelable: true });
    boundAria.dispatchEvent(boundClick);
    expect(boundClick.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.boundClicks()).toBe(0);

    // [attr.aria-disabled]="'true'" is preserved and blocks clicks
    expect(attrAria.getAttribute('aria-disabled')).toBe('true');
    const attrClick = new MouseEvent('click', { bubbles: true, cancelable: true });
    attrAria.dispatchEvent(attrClick);
    expect(attrClick.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.attrClicks()).toBe(0);

    // Clearing both restores normal interaction
    fixture.componentInstance.boundAriaDisabled.set(false);
    fixture.componentInstance.attrAriaDisabled.set(null);
    await fixture.whenStable();

    expect(boundAria.getAttribute('aria-disabled')).toBe('false');
    expect(boundAria.classList.contains('fui-button--disabled')).toBe(false);
    boundAria.click();
    expect(fixture.componentInstance.boundClicks()).toBe(1);

    expect(attrAria.getAttribute('aria-disabled')).toBeNull();
    attrAria.click();
    expect(fixture.componentInstance.attrClicks()).toBe(1);
  });

  it('removes href (even when [href] changes while disabled), sets role="link", suppresses auxclick, and restores href', async () => {
    @Component({
      imports: [FuiButton],
      template: `
        <a
          fuiButton
          [href]="url()"
          [disabled]="disabled()"
          [disabledFocusable]="disabledFocusable()"
          (click)="clicks.set(clicks() + 1)"
        >
          Link Button
        </a>
      `,
    })
    class HostComponent {
      readonly url = signal('#section-1');
      readonly disabled = signal(true);
      readonly disabledFocusable = signal(false);
      readonly clicks = signal(0);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const anchor = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(anchor.hasAttribute('disabled')).toBe(false);
    expect(anchor.hasAttribute('href')).toBe(false);
    expect(anchor.getAttribute('role')).toBe('link');
    expect(anchor.getAttribute('aria-disabled')).toBe('true');
    expect(anchor.getAttribute('tabindex')).toBe('-1');
    expect(anchor.classList.contains('fui-button--disabled')).toBe(true);

    // Updating [href] while disabled must not leak href back onto the DOM
    fixture.componentInstance.url.set('#section-2');
    await fixture.whenStable();
    expect(anchor.hasAttribute('href')).toBe(false);

    const clickWhileDisabled = new MouseEvent('click', { bubbles: true, cancelable: true });
    anchor.dispatchEvent(clickWhileDisabled);
    expect(clickWhileDisabled.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.clicks()).toBe(0);

    const middleClick = new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 1 });
    anchor.dispatchEvent(middleClick);
    expect(middleClick.defaultPrevented).toBe(true);

    // Switch to disabledFocusable: focusable with tabindex="0" and role="link", href still removed
    fixture.componentInstance.disabledFocusable.set(true);
    await fixture.whenStable();
    expect(anchor.hasAttribute('href')).toBe(false);
    expect(anchor.getAttribute('role')).toBe('link');
    expect(anchor.getAttribute('aria-disabled')).toBe('true');
    expect(anchor.getAttribute('tabindex')).toBe('0');

    // Re-enable: latest href restored, role / aria-disabled / tabindex cleared
    fixture.componentInstance.disabled.set(false);
    fixture.componentInstance.disabledFocusable.set(false);
    await fixture.whenStable();
    expect(anchor.getAttribute('href')).toBe('#section-2');
    expect(anchor.getAttribute('role')).toBeNull();
    expect(anchor.getAttribute('aria-disabled')).toBeNull();
    expect(anchor.getAttribute('tabindex')).toBeNull();

    const enabledClick = new MouseEvent('click', { bubbles: true, cancelable: true });
    anchor.dispatchEvent(enabledClick);
    expect(enabledClick.defaultPrevented).toBe(false);
    expect(fixture.componentInstance.clicks()).toBe(1);
  });

  it('adds role="button", tabindex="0", Enter (non-repeat), and Space (keyup) activation for <a fuiButton> without href', async () => {
    @Component({
      imports: [FuiButton],
      template: `<a fuiButton (click)="clicks.set(clicks() + 1)">Action Anchor</a>`,
    })
    class HostComponent {
      readonly clicks = signal(0);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const anchor = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(anchor.getAttribute('role')).toBe('button');
    expect(anchor.getAttribute('tabindex')).toBe('0');

    // Enter fires on non-repeat keydown only
    const enterEvent = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    });
    anchor.dispatchEvent(enterEvent);
    expect(enterEvent.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.clicks()).toBe(1);

    const repeatedEnter = new KeyboardEvent('keydown', {
      key: 'Enter',
      repeat: true,
      bubbles: true,
      cancelable: true,
    });
    anchor.dispatchEvent(repeatedEnter);
    expect(repeatedEnter.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.clicks()).toBe(1);

    // Space prevents scroll on keydown and activates on keyup (v9 parity)
    const spaceDown = new KeyboardEvent('keydown', {
      key: ' ',
      bubbles: true,
      cancelable: true,
    });
    anchor.dispatchEvent(spaceDown);
    expect(spaceDown.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.clicks()).toBe(1);

    const spaceUp = new KeyboardEvent('keyup', {
      key: ' ',
      bubbles: true,
      cancelable: true,
    });
    anchor.dispatchEvent(spaceUp);
    expect(spaceUp.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.clicks()).toBe(2);
  });

  it('recognizes RouterLink as a link target (no role="button") and handles initially disabled RouterLink', async () => {
    @Component({ template: `Target` })
    class TargetComponent {}

    @Component({
      imports: [FuiButton, RouterLink],
      template: `
        <a fuiButton class="enabled-link" [routerLink]="['/target']">Enabled Link</a>
        <a fuiButton class="disabled-link" [routerLink]="['/target']" [disabled]="disabled()">
          Initially Disabled Link
        </a>
      `,
    })
    class HostComponent {
      readonly disabled = signal(true);
    }

    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'target', component: TargetComponent }])],
    });

    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const enabledLink = fixture.nativeElement.querySelector('.enabled-link') as HTMLAnchorElement;
    const disabledLink = fixture.nativeElement.querySelector('.disabled-link') as HTMLAnchorElement;

    // Enabled RouterLink must not be misclassified as a button
    expect(enabledLink.getAttribute('href')).toBe('/target');
    expect(enabledLink.getAttribute('role')).toBeNull();
    expect(enabledLink.getAttribute('tabindex')).toBeNull();

    // Initially disabled RouterLink must strip href and set link semantics immediately
    expect(disabledLink.hasAttribute('href')).toBe(false);
    expect(disabledLink.getAttribute('role')).toBe('link');
    expect(disabledLink.getAttribute('tabindex')).toBe('-1');
    expect(disabledLink.getAttribute('aria-disabled')).toBe('true');

    disabledLink.click();
    await fixture.whenStable();
    expect(router.url).not.toBe('/target');

    // Re-enabling restores href and clears disabled attributes
    fixture.componentInstance.disabled.set(false);
    await fixture.whenStable();
    expect(disabledLink.getAttribute('href')).toBe('/target');
    expect(disabledLink.getAttribute('role')).toBeNull();
    expect(disabledLink.getAttribute('tabindex')).toBeNull();
    expect(disabledLink.getAttribute('aria-disabled')).toBeNull();
  });

  it('supports shorthand boolean attributes and renders an empty icon wrapper when no icon is projected', async () => {
    @Component({
      imports: [FuiButton],
      template: `<button fuiButton disabledFocusable iconOnly aria-label="Close"></button>`,
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const iconWrapper = button.querySelector('.fui-button__icon') as HTMLElement;

    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.classList.contains('fui-button--icon-only')).toBe(true);
    expect(iconWrapper.childNodes.length).toBe(0);
  });

  it('guards against pre-hydration event replay on SSR for disabledFocusable, aria-disabled buttons, and disabled anchors', async () => {
    @Component({
      imports: [FuiButton],
      template: `
        <button fuiButton class="focusable-btn" appearance="primary" disabledFocusable>
          SSR Button
        </button>
        <button fuiButton class="aria-btn" aria-disabled="true">SSR Aria Button</button>
        <a fuiButton class="disabled-anchor" href="/ssr" disabled>SSR Anchor</a>
      `,
    })
    class SsrHostComponent {}

    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });

    const fixture = TestBed.createComponent(SsrHostComponent);
    await fixture.whenStable();

    const focusableBtn = fixture.nativeElement.querySelector('.focusable-btn') as HTMLButtonElement;
    const ariaBtn = fixture.nativeElement.querySelector('.aria-btn') as HTMLButtonElement;
    const anchor = fixture.nativeElement.querySelector('.disabled-anchor') as HTMLAnchorElement;

    expect(focusableBtn.classList.contains('fui-button--primary')).toBe(true);
    expect(focusableBtn.hasAttribute('disabled')).toBe(true);
    expect(focusableBtn.getAttribute('aria-disabled')).toBe('true');

    expect(ariaBtn.hasAttribute('disabled')).toBe(true);
    expect(ariaBtn.getAttribute('aria-disabled')).toBe('true');

    expect(anchor.hasAttribute('href')).toBe(false);
    expect(anchor.getAttribute('role')).toBe('link');
    expect(anchor.getAttribute('aria-disabled')).toBe('true');
    expect(anchor.getAttribute('tabindex')).toBe('-1');
    expect(anchor.style.pointerEvents).toBe('none');
  });
});
