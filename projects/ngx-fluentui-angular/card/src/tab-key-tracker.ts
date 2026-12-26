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
    const document = inject(DOCUMENT);
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Tab') {
        this.isPressed = true;
        // The browser moves the focus right after the event.
        setTimeout(() => (this.isPressed = false));
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('keydown', onKeyDown, true));
  }
}
