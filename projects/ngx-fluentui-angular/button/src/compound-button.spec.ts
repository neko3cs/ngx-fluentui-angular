import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiButtonIcon } from './button';
import { FuiButtonSecondaryContent, FuiCompoundButton } from './compound-button';

describe('FuiCompoundButton', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiButtonIcon, FuiButtonSecondaryContent, FuiCompoundButton],
    template: `
      <button
        fuiCompoundButton
        appearance="primary"
        size="large"
        secondaryContent="Details"
        [disabledFocusable]="blocked()"
        (click)="clicks.set(clicks() + 1)"
      >
        <i fuiButtonIcon></i>Save
      </button>
      <a fuiCompoundButton href="#x">Open <b fuiButtonSecondaryContent>Rich</b></a>
    `,
  })
  class HostComponent {
    readonly blocked = signal(false);
    readonly clicks = signal(0);
  }

  it('renders the icon, label and secondary content with inherited button classes', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const button = el.querySelector('button')!;

    expect([...button.classList]).toEqual(
      expect.arrayContaining([
        'fui-button',
        'fui-compound-button',
        'fui-button--primary',
        'fui-button--large',
      ]),
    );
    expect(button.querySelector('.fui-button__icon i')).not.toBeNull();
    expect(button.querySelector('.fui-compound-button__secondary')?.textContent).toBe('Details');
    expect(button.querySelector('.fui-compound-button__content')?.textContent).toContain('Save');
    expect(el.querySelector('a .fui-compound-button__secondary b')?.textContent).toBe('Rich');
  });

  it('suppresses clicks but stays focusable with disabledFocusable', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;

    button.click();
    fixture.componentInstance.blocked.set(true);
    await fixture.whenStable();
    button.click();

    expect(fixture.componentInstance.clicks()).toBe(1);
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.disabled).toBe(false);
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('Details');
  });
});
