import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  TemplateRef,
  type Type,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { FuiAnnouncer, FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import { FuiToast, FuiToastTitle } from './toast';
import { type FuiToastContent, FuiToastRef, type FuiToastTemplateContext } from './toast.service';
import type { ToastEntry } from './toaster';

/** List item that owns the timeout, announcement and keyboard handling of one toast. @internal */
@Component({
  selector: 'fui-toast-container',
  imports: [FuiToast, FuiToastTitle, NgComponentOutlet, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './toast-container.html',
  providers: [{ provide: FuiToastRef, useExisting: FuiToastContainer }],
  host: {
    class: 'fui-toast-container',
    role: 'listitem',
    tabindex: '0',
    'animate.enter': 'fui-toast-container--enter',
    'animate.leave': 'fui-toast-container--leave',
    '[attr.aria-labelledby]': 'titleId',
    '[attr.aria-describedby]': 'hasBody() ? bodyId : null',
    '(mouseenter)': 'isHovered.set(true)',
    '(mouseleave)': 'isHovered.set(false)',
    '(window:blur)': 'isWindowBlurred.set(true)',
    '(window:focus)': 'isWindowBlurred.set(false)',
    '(keydown.delete)': 'onDelete($event)',
  },
})
export class FuiToastContainer extends FuiToastRef {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly ids = inject(FuiIdGenerator);
  readonly titleId = this.ids.next('toast-title');
  readonly bodyId = this.ids.next('toast-body');

  readonly entry = input.required<ToastEntry>();
  /** Pauses the timeout, e.g. while the focus is in the toaster. */
  readonly paused = input(false);

  protected readonly isHovered = signal(false);
  protected readonly isWindowBlurred = signal(false);
  protected readonly hasBody = signal(false);

  readonly intent = computed(() => this.entry().options().intent);
  private readonly isPaused = computed(() => {
    const { pauseOnHover, pauseOnWindowBlur } = this.entry().options();
    return (
      this.paused() ||
      this.entry().paused() ||
      (pauseOnHover && this.isHovered()) ||
      (pauseOnWindowBlur && this.isWindowBlurred())
    );
  });

  protected readonly text = computed(() => {
    const content = this.entry().content();
    return typeof content === 'string' ? content : null;
  });
  protected readonly template = computed(() => {
    const content: FuiToastContent = this.entry().content();
    return content instanceof TemplateRef ? content : null;
  });
  protected readonly component = computed(() => {
    const content = this.entry().content();
    return typeof content === 'function' ? (content as Type<unknown>) : null;
  });
  protected readonly context: FuiToastTemplateContext = { $implicit: this };
  /** Makes `FuiToastRef` injectable in templates declared elsewhere. */
  protected readonly contentInjector = Injector.create({
    parent: inject(Injector),
    providers: [{ provide: FuiToastRef, useValue: this }],
  });

  override get toastId(): string {
    return this.entry().toastId;
  }

  constructor() {
    super();
    const announcer = inject(FuiAnnouncer);

    // `options` / `content` get new values on every update, which announces the toast again.
    afterRenderEffect({
      read: () => {
        this.entry().content();
        const { politeness, intent = 'info' } = this.entry().options();
        this.hasBody.set(this.hostElement.querySelector('.fui-toast-body') !== null);
        announcer.announce(
          this.hostElement.textContent,
          politeness ?? (intent === 'info' ? 'polite' : 'assertive'),
        );
      },
    });

    let remaining = 0;
    let timedOptions: unknown = null;
    effect((onCleanup) => {
      const options = this.entry().options();
      if (options !== timedOptions) {
        timedOptions = options;
        remaining = options.timeout;
      }
      if (options.timeout < 0 || this.isPaused()) {
        return;
      }
      const startedAt = Date.now();
      const timer = setTimeout(() => this.dismiss(), remaining);
      onCleanup(() => {
        clearTimeout(timer);
        remaining = Math.max(0, remaining - (Date.now() - startedAt));
      });
    });

    afterNextRender(() => this.entry().options().onStatusChange?.('visible'));
    inject(DestroyRef).onDestroy(() => this.entry().options().onStatusChange?.('unmounted'));
  }

  dismiss(): void {
    this.entry().dismiss();
  }

  protected onDelete(event: Event): void {
    if (!(event.target as Element).closest('input, textarea, select, [contenteditable]')) {
      event.preventDefault();
      this.dismiss();
    }
  }
}
