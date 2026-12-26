import {
  type OverlayRef,
  createGlobalPositionStrategy,
  createOverlayRef,
} from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { DOCUMENT, NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  PLATFORM_ID,
  type Signal,
  type TemplateRef,
  ViewContainerRef,
  ViewEncapsulation,
  type WritableSignal,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { bindFluentOverlayTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { FuiToastContainer } from './toast-container';
import {
  type FuiToastCommand,
  type FuiToastContent,
  type FuiToastOffset,
  type FuiToastOptions,
  type FuiToastPosition,
  FuiToastService,
} from './toast.service';

type ResolvedToastOptions = FuiToastOptions &
  Required<Pick<FuiToastOptions, 'position' | 'timeout' | 'pauseOnHover' | 'pauseOnWindowBlur'>>;

/** State of a displayed or queued toast. @internal */
export interface ToastEntry {
  readonly toastId: string;
  readonly content: WritableSignal<FuiToastContent>;
  readonly options: WritableSignal<ResolvedToastOptions>;
  /** Whether it was paused with `pauseToast()`. */
  readonly paused: WritableSignal<boolean>;
  dismiss(): void;
}

const POSITIONS: readonly FuiToastPosition[] = [
  'top',
  'top-start',
  'top-end',
  'bottom',
  'bottom-start',
  'bottom-end',
];

/** Keeps the empty overlay until the exit animation of the last toast has finished. */
const DETACH_DELAY_MS = 500;

/**
 * Fluent 2 Toaster following `@fluentui/react-components` v9: shows the toasts dispatched with
 * {@link FuiToastService}. Render one per application, or several with different `toasterId`s.
 *
 * Toasts are rendered in a CDK overlay with the theme and `dir` of the `<fui-fluent-provider>`
 * around the toaster, or in place with `inline`. While the focus is in a toast, timeouts are paused, Delete dismisses it and
 * Escape dismisses all toasts.
 */
@Component({
  selector: 'fui-toaster',
  imports: [FuiToastContainer, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './toaster.css',
  templateUrl: './toaster.html',
  host: {
    '[class.fui-toaster--inline]': 'inline()',
    '(document:keydown)': 'onDocumentKeyDown($event)',
  },
})
export class FuiToaster {
  private readonly document = inject(DOCUMENT);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly template = viewChild.required<TemplateRef<unknown>>('toasts');

  private overlayRef: OverlayRef | null = null;
  private detachTimer: ReturnType<typeof setTimeout> | undefined;
  /** Element to focus again after the last toast that had the focus is dismissed. */
  private focusOrigin: HTMLElement | null = null;

  private readonly visible = signal<readonly ToastEntry[]>([]);
  private queue: readonly ToastEntry[] = [];
  protected readonly hasFocus = signal(false);

  /** ID that toasts are dispatched to. Only needed with several toasters. */
  readonly toasterId = input<string | undefined>(undefined);

  /** Default position of the toasts. Defaults to `'bottom-end'`. */
  readonly position = input<FuiToastPosition>('bottom-end');

  /**
   * Renders the toasts here in the DOM instead of in an overlay. They are placed at the edges of the
   * closest positioned ancestor, e.g. with `position: relative`, instead of the viewport.
   */
  readonly inline = input(false, { transform: booleanAttribute });

  /** Default milliseconds until a toast is dismissed. Negative values keep it open. */
  readonly timeout = input(3000, { transform: numberAttribute });

  /** Number of toasts shown at once. Further toasts are queued. Unlimited by default. */
  readonly limit = input(Infinity, {
    transform: (value: unknown) => numberAttribute(value, Infinity),
  });

  /** Whether timeouts are paused while the pointer is over the toast. Defaults to `true`. */
  readonly pauseOnHover = input(true, { transform: booleanAttribute });

  /** Whether timeouts are paused while the window is not focused. */
  readonly pauseOnWindowBlur = input(false, { transform: booleanAttribute });

  /** Distance from the edges of the viewport (or container with `inline`), for all positions or for each of them. */
  readonly offset = input<FuiToastOffset | Partial<Record<FuiToastPosition, FuiToastOffset>>>({});

  /** Returns whether a key press should move the focus to the most recent toast. */
  readonly focusShortcut = input<((event: KeyboardEvent) => boolean) | undefined>(undefined);

  /**
   * Visible toasts by position; the most recent one is the closest to the edge. Empty lists stay
   * rendered, because Angular skips exit animations inside a removed parent.
   */
  protected readonly lists: Signal<
    { position: FuiToastPosition; toasts: ToastEntry[]; horizontal: string; vertical: string }[]
  > = computed(() => {
    const visible = this.visible();
    return POSITIONS.map((position) => {
      const toasts = visible.filter((toast) => toast.options().position === position);
      if (position.startsWith('top')) {
        toasts.reverse();
      }
      const all = this.offset();
      const offset: FuiToastOffset =
        'horizontal' in all || 'vertical' in all
          ? (all as FuiToastOffset)
          : ((all as Partial<Record<FuiToastPosition, FuiToastOffset>>)[position] ?? {});
      const isCentered = position === 'top' || position === 'bottom';
      return {
        position,
        toasts,
        horizontal: `${offset.horizontal ?? (isCentered ? 0 : 20)}px`,
        vertical: `${offset.vertical ?? 16}px`,
      };
    });
  });

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      const unsubscribe = inject(FuiToastService).listen((command) => {
        if (command.toasterId === this.toasterId()) {
          this.handle(command);
        }
      });
      inject(DestroyRef).onDestroy(unsubscribe);

      // Moves visible toasts when `inline` changes.
      effect(() => {
        this.inline();
        untracked(() => {
          this.hasFocus.set(false);
          if (this.visible().length > 0) {
            this.updateOverlay(false);
          }
        });
      });
    }
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.detachTimer);
      this.overlayRef?.dispose();
    });
  }

  protected onFocusIn(event: FocusEvent): void {
    const origin = event.relatedTarget;
    if (!this.hasFocus() && origin instanceof HTMLElement) {
      this.focusOrigin = origin;
    }
    this.hasFocus.set(true);
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.contains(event.relatedTarget as Node | null)) {
      this.hasFocus.set(false);
    }
  }

  protected onEscape(event: Event): void {
    // Escape can also cancel an IME composition in a toast.
    if ((event as KeyboardEvent).isComposing) {
      return;
    }
    // Keep Escape from also closing an enclosing or underlying dialog, popover, etc.
    event.preventDefault();
    event.stopPropagation();
    this.dismissAll(this.visible());
  }

  protected onDocumentKeyDown(event: KeyboardEvent): void {
    if (this.focusShortcut()?.(event)) {
      this.focusMostRecent();
    }
  }

  private handle(command: FuiToastCommand): void {
    switch (command.type) {
      case 'dispatch':
        this.dispatch(command.content, command.options);
        break;
      case 'update': {
        const { content, ...options } = command.update;
        const toast = this.find(options.toastId);
        toast?.options.update((current) => ({ ...current, ...withoutUndefined(options) }));
        if (content !== undefined) {
          toast?.content.set(content);
        }
        break;
      }
      case 'dismiss':
        this.dismiss(this.find(command.toastId));
        break;
      case 'dismiss-all':
        this.dismissAll([...this.queue, ...this.visible()]);
        break;
      case 'pause':
      case 'play':
        this.find(command.toastId)?.paused.set(command.type === 'pause');
        break;
    }
  }

  private dispatch(content: FuiToastContent, options: FuiToastOptions & { toastId: string }): void {
    if (this.find(options.toastId)) {
      return;
    }
    const toast: ToastEntry = {
      toastId: options.toastId,
      content: signal(content),
      options: signal({
        position: this.position(),
        timeout: this.timeout(),
        pauseOnHover: this.pauseOnHover(),
        pauseOnWindowBlur: this.pauseOnWindowBlur(),
        ...withoutUndefined(options),
      }),
      paused: signal(false),
      dismiss: () => this.dismiss(toast),
    };
    options.onStatusChange?.('queued');
    this.queue = [...this.queue, toast];
    this.showQueued();
  }

  /** Moves toasts from the queue to the screen as far as `limit` allows. */
  private showQueued(): void {
    const priority = (toast: ToastEntry): number => toast.options().priority ?? 0;
    const previous = this.visible().length;
    while (this.queue.length > 0 && this.visible().length < this.limit()) {
      const next = this.queue.reduce((a, b) => (priority(b) < priority(a) ? b : a));
      this.queue = this.queue.filter((toast) => toast !== next);
      this.visible.update((toasts) => [...toasts, next]);
    }
    this.updateOverlay(this.visible().length > previous);
  }

  private dismissAll(toasts: readonly ToastEntry[]): void {
    toasts.forEach((toast) => this.dismiss(toast));
  }

  private dismiss(toast: ToastEntry | undefined): void {
    if (!toast || !this.find(toast.toastId)) {
      return;
    }
    const hadFocus = this.elementOf(toast)?.contains(this.document.activeElement) ?? false;
    this.queue = this.queue.filter((item) => item !== toast);
    this.visible.update((toasts) => toasts.filter((item) => item !== toast));
    toast.options().onStatusChange?.('dismissed');
    this.showQueued();
    if (hadFocus) {
      this.restoreFocus();
    }
  }

  private find(toastId: string): ToastEntry | undefined {
    return [...this.visible(), ...this.queue].find((toast) => toast.toastId === toastId);
  }

  // --- Focus ---------------------------------------------------------------------------------

  private restoreFocus(): void {
    if (!this.focusMostRecent()) {
      this.focusOrigin?.focus();
      this.focusOrigin = null;
      this.hasFocus.set(false);
    }
  }

  /** Focuses the most recent rendered toast. Returns whether there is one. */
  private focusMostRecent(): boolean {
    const element = this.visible()
      .map((toast) => this.elementOf(toast))
      .filter((item) => item !== null)
      .at(-1);
    element?.focus();
    return element !== undefined;
  }

  private elementOf(toast: ToastEntry): HTMLElement | null {
    const items = this.container()?.querySelectorAll<HTMLElement>('[data-toast-id]');
    return (
      Array.from(items ?? []).find((item) => item.dataset['toastId'] === toast.toastId) ?? null
    );
  }

  private contains(node: Node | null): boolean {
    return this.container()?.contains(node) ?? false;
  }

  /** Element that the lists are rendered in. */
  private container(): HTMLElement | undefined {
    return this.inline() ? this.hostElement : this.overlayRef?.overlayElement;
  }

  // --- Overlay -------------------------------------------------------------------------------

  private updateOverlay(added: boolean): void {
    clearTimeout(this.detachTimer);
    if (this.inline()) {
      this.overlayRef?.detach();
      return;
    }
    if (this.visible().length === 0) {
      this.detachTimer = setTimeout(() => this.overlayRef?.detach(), DETACH_DELAY_MS);
      return;
    }
    if (!this.overlayRef) {
      this.overlayRef = createOverlayRef(this.injector, {
        panelClass: 'fui-toaster',
        positionStrategy: createGlobalPositionStrategy(this.injector),
        width: '100%',
        height: '100%',
      });
      // Register the pane for CDK outside-click hit testing in parent overlays.
      this.overlayRef.outsidePointerEvents().subscribe();
    }
    if (added && this.overlayRef.hasAttached()) {
      const host = this.overlayRef.hostElement;
      const parent = host.parentElement;
      const focused = host.ownerDocument.activeElement;
      if (this.overlayRef.getConfig().usePopover) {
        // The top layer is ordered by showPopover(), independently of DOM order.
        host.hidePopover();
        host.showPopover();
      } else if (parent && host.nextElementSibling) {
        if (parent.moveBefore) {
          parent.moveBefore(host, null);
        } else {
          parent.appendChild(host);
        }
      }
      if (
        focused instanceof HTMLElement &&
        host.contains(focused) &&
        host.ownerDocument.activeElement !== focused
      ) {
        focused.focus({ preventScroll: true });
      }
    }
    if (!this.overlayRef.hasAttached()) {
      this.overlayRef.attach(new TemplatePortal(this.template(), this.viewContainer));
      bindFluentOverlayTheme(this.overlayRef, this.injector);
    }
  }
}

function withoutUndefined<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as T;
}
