import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiSpinner } from './spinner';

describe('FuiSpinner', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiSpinner],
    template: `
      <fui-spinner size="huge" appearance="inverted" labelPosition="below" [label]="label()" />
    `,
  })
  class HostComponent {
    readonly label = signal('Loading');
  }

  it('is a progressbar named by its label', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const spinner = (fixture.nativeElement as HTMLElement).querySelector('fui-spinner')!;

    expect(spinner.getAttribute('role')).toBe('progressbar');
    const id = spinner.getAttribute('aria-labelledby');
    expect(spinner.querySelector(`[id="${id}"]`)!.textContent).toBe('Loading');
    for (const name of ['huge', 'inverted', 'label-below']) {
      expect(spinner.classList).toContain(`fui-spinner--${name}`);
    }

    fixture.componentInstance.label.set('');
    await fixture.whenStable();
    expect(spinner.hasAttribute('aria-labelledby')).toBe(false);
  });

  describe('delay', () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiSpinner],
      template: `<fui-spinner label="Loading" [delay]="delay()" />`,
    })
    class DelayHost {
      readonly delay = signal(200);
    }

    function setup() {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const fixture = TestBed.createComponent(DelayHost);
      const wait = (ms: number) => {
        vi.advanceTimersByTime(ms);
        fixture.detectChanges();
      };
      wait(0);
      const spinner = (fixture.nativeElement as HTMLElement).querySelector('fui-spinner')!;
      const isShown = () => spinner.querySelector('.fui-spinner__spinner') !== null;
      return { fixture, delay: fixture.componentInstance.delay, spinner, isShown, wait };
    }

    afterEach(() => vi.useRealTimers());

    it('shows the spinner and label after the delay', () => {
      const { spinner, isShown, wait } = setup();
      expect(spinner.getAttribute('role')).toBe('progressbar');
      wait(199);
      expect(isShown()).toBe(false);
      expect(spinner.textContent).toBe('');
      expect(spinner.hasAttribute('aria-labelledby')).toBe(false);
      wait(1);
      expect(isShown()).toBe(true);
      expect(spinner.textContent).toBe('Loading');
      expect(spinner.hasAttribute('aria-labelledby')).toBe(true);
    });

    it('starts over when the delay changes, but stays shown afterwards', () => {
      const { delay, isShown, wait } = setup();
      wait(150);
      delay.set(100);
      wait(0);
      wait(99);
      expect(isShown()).toBe(false);
      wait(1);
      expect(isShown()).toBe(true);
      delay.set(500);
      wait(0);
      expect(isShown()).toBe(true);
    });

    it('is shown immediately without a positive delay', () => {
      const { delay, isShown, wait } = setup();
      delay.set(0);
      wait(0);
      expect(isShown()).toBe(true);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('leaves no timer behind when it is destroyed', () => {
      const { fixture } = setup();
      expect(vi.getTimerCount()).toBe(1);
      fixture.destroy();
      expect(vi.getTimerCount()).toBe(0);
    });

    it('does not render the spinner on the server', async () => {
      const html = await renderOnServer(DelayHost);
      expect(html).toContain('role="progressbar"');
      expect(html).not.toContain('class="fui-spinner__');
    });
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('Loading');
  });
});
