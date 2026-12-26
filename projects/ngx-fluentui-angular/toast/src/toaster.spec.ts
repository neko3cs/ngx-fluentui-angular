import { Component, effect, type TemplateRef, inject, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FuiAnnouncer } from '@neko3cs/ngx-fluentui-angular/core';
import { FluentProvider, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { press, renderOnServer } from '../../testing/test-utils';
import {
  FuiToast,
  FuiToastBody,
  FuiToastBodySubtitle,
  FuiToastFooter,
  FuiToastTitle,
  FuiToastTitleAction,
  FuiToastTrigger,
} from './toast';
import {
  type FuiToastOffset,
  FuiToastRef,
  FuiToastService,
  type FuiToastTemplateContext,
} from './toast.service';
import { FuiToaster } from './toaster';

const toasts = () => [...document.querySelectorAll<HTMLElement>('.fui-toast-container')];
const titles = () => toasts().map((toast) => toast.textContent!.trim());

describe('FuiToaster', () => {
  @Component({
    imports: [
      FluentProvider,
      FuiToast,
      FuiToastBody,
      FuiToastBodySubtitle,
      FuiToastFooter,
      FuiToastTitle,
      FuiToastTitleAction,
      FuiToastTrigger,
      FuiToaster,
    ],
    template: `
      <button id="origin" type="button">Origin</button>
      <fui-fluent-provider [theme]="theme" dir="rtl">
        <fui-toaster [limit]="limit()" [offset]="offset()" [focusShortcut]="shortcut" />
      </fui-fluent-provider>
      <fui-toaster toasterId="second" position="top" timeout="-1" />

      <ng-template #rich let-toast>
        <fui-toast appearance="inverted">
          <fui-toast-title>Saved<i fuiToastTitleAction></i></fui-toast-title>
          <fui-toast-body>Body<span fuiToastBodySubtitle>Sub</span></fui-toast-body>
          <fui-toast-footer>
            <button type="button" fuiToastTrigger>Close</button><b>{{ toast.toastId }}</b>
          </fui-toast-footer>
        </fui-toast>
      </ng-template>
    `,
  })
  class HostComponent {
    readonly theme = webDarkTheme;
    readonly limit = signal(Infinity);
    readonly offset = signal<FuiToastOffset>({});
    readonly rich = viewChild.required<TemplateRef<FuiToastTemplateContext>>('rich');
    readonly shortcut = (event: KeyboardEvent) => event.ctrlKey && event.key === 'm';
  }

  it.each([0, 1])('dispatches once from an effect with %i existing toasts', async (count) => {
    const { service, render } = await setup();
    if (count) service.dispatchToast('existing');
    let runs = 0;
    TestBed.runInInjectionContext(() =>
      effect(() => {
        if (++runs < 3) service.dispatchToast('effect');
      }),
    );
    render();
    render();
    expect(runs).toBe(1);
    expect(toasts()).toHaveLength(count + 1);
  });

  async function setup() {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    const announce = vi.spyOn(TestBed.inject(FuiAnnouncer), 'announce');
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const service = TestBed.inject(FuiToastService);
    const render = () => fixture.detectChanges();
    const wait = (ms: number) => {
      vi.advanceTimersByTime(ms);
      render();
    };
    return { fixture, host: fixture.componentInstance, service, announce, render, wait };
  }

  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  it('raises the existing pane without restarting toast timeouts', async () => {
    const { service, render, wait } = await setup();
    service.dispatchToast('first', { timeout: 1000 });
    render();
    const first = toasts()[0];
    const pane = first.closest('.cdk-overlay-pane')!.parentElement!;
    const other = document.createElement('div');
    pane.after(other);
    wait(600);
    service.dispatchToast('second', { timeout: -1 });
    render();
    expect(pane.previousElementSibling).toBe(other);
    expect(toasts()).toContain(first);
    wait(500);
    expect(titles()).toEqual(['second']);
  });
  it('shows a text toast, announces it and dismisses it after the timeout', async () => {
    const { service, announce, render, wait } = await setup();
    const statuses: string[] = [];
    const id = service.dispatchToast('Hello', {
      intent: 'success',
      onStatusChange: (status) => statuses.push(status),
    });
    render();

    expect(id).toBeTruthy();
    expect(titles()).toEqual(['Hello']);
    const [toast] = toasts();
    expect(toast.getAttribute('role')).toBe('listitem');
    expect(toast.parentElement!.getAttribute('role')).toBe('list');
    expect(toast.parentElement!.classList).toContain('fui-toaster__list--bottom-end');
    expect(document.getElementById(toast.getAttribute('aria-labelledby')!)!.textContent).toBe(
      'Hello',
    );
    expect(toast.hasAttribute('aria-describedby')).toBe(false);
    expect(toast.querySelector('.fui-toast-title__media--success svg')).not.toBeNull();
    expect(announce).toHaveBeenLastCalledWith('Hello', 'assertive');

    wait(2999);
    expect(titles()).toEqual(['Hello']);
    wait(1);
    expect(titles()).toEqual([]);
    expect(statuses).toEqual(['queued', 'visible', 'dismissed', 'unmounted']);
  });

  it('is polite for info toasts unless overridden', async () => {
    const { service, announce, render } = await setup();
    service.dispatchToast('Info');
    render();
    expect(announce).toHaveBeenLastCalledWith('Info', 'polite');
    service.dispatchToast('Now', { politeness: 'assertive' });
    render();
    expect(announce).toHaveBeenLastCalledWith('Now', 'assertive');
  });

  it('renders templates with title, body, subtitle, action and trigger', async () => {
    const { host, service, render } = await setup();
    service.dispatchToast(host.rich(), { toastId: 'rich', intent: 'error', timeout: -1 });
    render();
    const [toast] = toasts();

    expect(toast.querySelector('.fui-toast--inverted')).not.toBeNull();
    expect(toast.querySelector('.fui-toast-title__media--error')).not.toBeNull();
    expect(toast.querySelector('.fui-toast-title__action i')).not.toBeNull();
    expect(toast.querySelector('.fui-toast-body__subtitle')!.textContent).toBe('Sub');
    expect(toast.querySelector('b')!.textContent).toBe('rich');
    render();
    expect(document.getElementById(toast.getAttribute('aria-describedby')!)!.textContent).toContain(
      'Body',
    );

    toast.querySelector('button')!.click();
    render();
    expect(toasts()).toEqual([]);
  });

  it('renders components, which can inject FuiToastRef', async () => {
    @Component({ template: `<button type="button" (click)="toast.dismiss()">Undo</button>` })
    class UndoToast {
      protected readonly toast = inject(FuiToastRef);
    }
    const { service, render } = await setup();
    service.dispatchToast(UndoToast);
    render();
    toasts()[0].querySelector('button')!.click();
    render();
    expect(toasts()).toEqual([]);
  });

  it('pauses the timeout on hover, on focus and with pauseToast()', async () => {
    const { service, render, wait } = await setup();
    const id = service.dispatchToast('Hello');
    render();
    const [toast] = toasts();
    wait(2000);

    toast.dispatchEvent(new MouseEvent('mouseenter'));
    render();
    wait(10_000);
    expect(titles()).toEqual(['Hello']);
    toast.dispatchEvent(new MouseEvent('mouseleave'));
    render();

    toast.focus();
    render();
    wait(10_000);
    expect(titles()).toEqual(['Hello']);
    toast.blur();
    render();

    service.pauseToast(id);
    render();
    wait(10_000);
    expect(titles()).toEqual(['Hello']);
    service.playToast(id);
    render();

    // Only the remaining second counts down.
    wait(999);
    expect(titles()).toEqual(['Hello']);
    wait(1);
    expect(titles()).toEqual([]);
  });

  it('respects pauseOnHover: false and pauses on window blur when asked', async () => {
    const { service, render, wait } = await setup();
    service.dispatchToast('Hover', { pauseOnHover: false });
    service.dispatchToast('Blur', { pauseOnWindowBlur: true });
    render();
    toasts().forEach((toast) => toast.dispatchEvent(new MouseEvent('mouseenter')));
    toasts().forEach((toast) => toast.dispatchEvent(new MouseEvent('mouseleave')));
    toasts()[0].dispatchEvent(new MouseEvent('mouseenter'));
    window.dispatchEvent(new Event('blur'));
    render();
    wait(5000);
    expect(titles()).toEqual(['Blur']);
    window.dispatchEvent(new Event('focus'));
    render();
    wait(3000);
    expect(titles()).toEqual([]);
  });

  it('updates a toast in place, restarting the timeout and announcing it', async () => {
    const { service, announce, render, wait } = await setup();
    const toastId = service.dispatchToast('Saving', { timeout: -1 });
    render();
    const [toast] = toasts();
    wait(60_000);
    service.updateToast({ toastId, content: 'Saved', intent: 'success', timeout: 1000 });
    render();
    expect(toasts()).toEqual([toast]);
    expect(titles()).toEqual(['Saved']);
    expect(announce).toHaveBeenLastCalledWith('Saved', 'assertive');
    wait(1000);
    expect(titles()).toEqual([]);
  });

  it('queues toasts over the limit and shows them by priority', async () => {
    const { host, service, render } = await setup();
    host.limit.set(1);
    render();
    const first = service.dispatchToast('first');
    service.dispatchToast('later', { priority: 2 });
    const dropped = service.dispatchToast('dropped', { priority: 0 });
    service.dispatchToast('next', { priority: 1 });
    render();
    expect(titles()).toEqual(['first']);

    service.dismissToast(dropped);
    service.dismissToast(first);
    render();
    expect(titles()).toEqual(['next']);

    service.dismissAllToasts();
    render();
    expect(titles()).toEqual([]);
  });

  it('places toasts by position, newest closest to the edge, and ignores duplicate IDs', async () => {
    const { host, service, render } = await setup();
    host.offset.set({ horizontal: 8, vertical: 4 });
    for (const text of ['a', 'b']) {
      service.dispatchToast(text, { position: 'top-start' });
      service.dispatchToast(text.toUpperCase(), { toastId: text });
    }
    service.dispatchToast('duplicate', { toastId: 'a' });
    render();
    expect(titles()).toEqual(['b', 'a', 'A', 'B']);
    const list = toasts()[0].parentElement!;
    expect(list.style.getPropertyValue('--fui-toaster-horizontal')).toBe('8px');
    expect(list.style.getPropertyValue('--fui-toaster-vertical')).toBe('4px');
  });

  it('routes toasts by toasterId', async () => {
    const { service, render, wait } = await setup();
    service.dispatchToast('second', { toasterId: 'second' });
    render();
    wait(60_000);
    expect(titles()).toEqual(['second']);
    expect(toasts()[0].parentElement!.classList).toContain('fui-toaster__list--top');
    service.dismissAllToasts();
    render();
    expect(titles()).toEqual(['second']);
    service.dismissAllToasts('second');
    render();
    expect(titles()).toEqual([]);
  });

  it('handles Delete, Escape and the focus shortcut, and restores the focus', async () => {
    const { service, render } = await setup();
    const origin = document.getElementById('origin')!;
    ['a', 'b', 'c'].forEach((text) => service.dispatchToast(text));
    render();
    const [a, b, c] = toasts();

    origin.focus();
    press(document.body, 'm', { ctrlKey: true });
    render();
    expect(document.activeElement).toBe(c);

    press(c, 'Delete');
    render();
    expect(titles()).toEqual(['a', 'b']);
    expect(document.activeElement).toBe(b);

    press(a, 'Escape', { isComposing: true });
    render();
    expect(titles()).toEqual(['a', 'b']);

    const keydown = vi.fn();
    document.addEventListener('keydown', keydown);
    a.focus();
    press(a, 'Escape');
    document.removeEventListener('keydown', keydown);
    render();
    expect(titles()).toEqual([]);
    expect(keydown).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(origin);
  });

  it('propagates the subtree theme and dir, and detaches the empty overlay', async () => {
    const { fixture, service, render, wait } = await setup();
    service.dispatchToast('Hello');
    render();
    const pane = document.querySelector('.fui-toaster')!;
    const scope = (fixture.nativeElement as HTMLElement)
      .querySelector('fui-fluent-provider')!
      .getAttribute('data-fui-theme-scope');
    expect(scope).toBeTruthy();
    expect(pane.getAttribute('data-fui-theme-scope')).toBe(scope);
    expect(pane.getAttribute('dir')).toBe('rtl');

    service.dismissAllToasts();
    render();
    wait(500);
    expect(document.querySelector('.fui-toaster__list')).toBeNull();

    service.dispatchToast('Again');
    render();
    expect(titles()).toEqual(['Again']);
    fixture.destroy();
    expect(document.querySelector('.fui-toaster')).toBeNull();
  });

  describe('inline', () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiToaster],
      template: `
        <button id="origin" type="button">Origin</button>
        <div id="container">
          <fui-toaster [inline]="inline()" position="top-start" [focusShortcut]="shortcut" />
        </div>
      `,
    })
    class InlineHost {
      readonly inline = signal(true);
      readonly shortcut = (event: KeyboardEvent) => event.key === 'm';
    }

    async function setupInline() {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
      const announce = vi.spyOn(TestBed.inject(FuiAnnouncer), 'announce');
      const fixture = TestBed.createComponent(InlineHost);
      document.body.appendChild(fixture.nativeElement);
      fixture.detectChanges();
      const service = TestBed.inject(FuiToastService);
      const wait = (ms: number) => {
        vi.advanceTimersByTime(ms);
        fixture.detectChanges();
      };
      const dispatch = (text: string, options = {}) => {
        service.dispatchToast(text, options);
        fixture.detectChanges();
      };
      const container = document.getElementById('container')!;
      return { fixture, host: fixture.componentInstance, announce, dispatch, wait, container };
    }

    it('renders the toasts in place, announcing and dismissing them as usual', async () => {
      const { announce, dispatch, wait, container } = await setupInline();
      dispatch('Default');
      dispatch('Bottom', { position: 'bottom', intent: 'error', timeout: -1 });
      expect(document.querySelector('.cdk-overlay-container')).toBeNull();
      expect(toasts().every((toast) => container.contains(toast))).toBe(true);
      expect(
        toasts().map((toast) => toast.parentElement!.className.replace('fui-toaster__list ', '')),
      ).toEqual(['fui-toaster__list--top-start', 'fui-toaster__list--bottom']);
      expect(announce).toHaveBeenCalledWith('Default', 'polite');
      expect(announce).toHaveBeenLastCalledWith('Bottom', 'assertive');
      wait(3000);
      expect(titles()).toEqual(['Bottom']);
    });

    it('handles the focus shortcut, Delete and Escape, and restores the focus', async () => {
      const { fixture, dispatch } = await setupInline();
      const origin = document.getElementById('origin')!;
      dispatch('first', { timeout: -1 });
      dispatch('second', { timeout: -1 });
      origin.focus();
      press(origin, 'm');
      expect(document.activeElement!.textContent!.trim()).toBe('second');
      press(document.activeElement!, 'Delete');
      fixture.detectChanges();
      expect(document.activeElement!.textContent!.trim()).toBe('first');
      expect(press(document.activeElement!, 'Escape').defaultPrevented).toBe(true);
      fixture.detectChanges();
      expect(toasts()).toEqual([]);
      expect(document.activeElement).toBe(origin);
    });

    it('moves visible toasts when it changes', async () => {
      const { fixture, host, dispatch, container } = await setupInline();
      dispatch('Hello', { timeout: -1 });
      for (const inline of [false, true]) {
        host.inline.set(inline);
        fixture.detectChanges();
        expect(titles()).toEqual(['Hello']);
        expect(container.contains(toasts()[0])).toBe(inline);
      }
    });

    it('resumes auto-dismiss when inline toggles while a toast has focus', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
      try {
        const { fixture, host, dispatch } = await setupInline();
        dispatch('Auto', { timeout: 500 });
        toasts()[0].dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        fixture.detectChanges();

        host.inline.set(false);
        fixture.detectChanges();
        vi.advanceTimersByTime(600);
        fixture.detectChanges();
        expect(titles()).toEqual([]);
      } finally {
        vi.useRealTimers();
      }
    });

    it('renders on the server', async () => {
      expect(await renderOnServer(InlineHost)).toContain('fui-toaster--inline');
    });
  });

  it('does nothing on the server', async () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiToaster, FuiToast, FuiToastTitle],
      template: `<fui-toaster /><fui-toast><fui-toast-title>Static</fui-toast-title></fui-toast>`,
    })
    class SsrRoot {
      constructor() {
        const service = inject(FuiToastService);
        queueMicrotask(() => service.dispatchToast('dispatched'));
      }
    }
    const html = await renderOnServer(SsrRoot);
    expect(html).toContain('Static');
    expect(html).not.toContain('dispatched');
  });
});
