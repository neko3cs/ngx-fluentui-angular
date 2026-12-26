import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, PLATFORM_ID, inject } from '@angular/core';

/** Tells the focus moved by the Tab key from clicks and calls of `focus()`. */
@Injectable({ providedIn: 'root' })
export class TabKeyTracker {
  private isPressed = false;
  private readonly tabHandlers = new Map<
    HTMLElement,
    (event: KeyboardEvent, active: HTMLElement) => void
  >();

  /** Whether the browser is currently moving the focus because Tab was pressed. */
  get isMovingFocus(): boolean {
    return this.isPressed;
  }

  /** Marks `fn` as a Tab-driven focus move (e.g. wrapping inside a `no-tab` card). */
  runAsTabMove(fn: () => void): void {
    const previous = this.isPressed;
    this.isPressed = true;
    try {
      fn();
    } finally {
      this.isPressed = previous;
    }
  }

  /**
   * Registers a handler called when Tab was not prevented and a popup moved focus into `element`
   * (so `activeElement !== event.target`), walking up from the active element.
   */
  register(
    element: HTMLElement,
    handler: (event: KeyboardEvent, active: HTMLElement) => void,
  ): () => void {
    this.tabHandlers.set(element, handler);
    return () => this.tabHandlers.delete(element);
  }

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    const document = inject(DOCUMENT);
    const window = document.defaultView!;
    const onKeyDown = (event: KeyboardEvent): void => {
      // Popups move the focus themselves while they handle the event.
      if (event.key === 'Tab' && !event.defaultPrevented && !event.isComposing) {
        const active = document.activeElement;
        if (active instanceof HTMLElement && active !== event.target) {
          for (let el: HTMLElement | null = active; el; el = el.parentElement) {
            this.tabHandlers.get(el)?.(event, active);
            if (event.defaultPrevented) {
              return;
            }
          }
        }
        this.isPressed = true;
        // The browser moves the focus right after the event.
        setTimeout(() => (this.isPressed = false));
      }
    };
    // The last listeners to be called.
    window.addEventListener('keydown', onKeyDown);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('keydown', onKeyDown));
  }
}
