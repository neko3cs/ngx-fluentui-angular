import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, PLATFORM_ID, inject } from '@angular/core';

/** Tells the focus moved by the Tab key from clicks and calls of `focus()`. */
@Injectable({ providedIn: 'root' })
export class TabKeyTracker {
  private isPressed = false;

  /** Whether the browser is currently moving the focus because Tab was pressed. */
  get isMovingFocus(): boolean {
    return this.isPressed;
  }

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    const window = inject(DOCUMENT).defaultView!;
    const onKeyDown = (event: KeyboardEvent): void => {
      // Popups move the focus themselves while they handle the event.
      if (event.key === 'Tab' && !event.defaultPrevented) {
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
