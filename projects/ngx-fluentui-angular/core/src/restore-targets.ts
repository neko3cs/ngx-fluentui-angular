import {
  DOCUMENT,
  type ElementRef,
  Injectable,
  type Signal,
  afterRenderEffect,
  inject,
} from '@angular/core';

/**
 * Coordinates which element gets the focus back when overlays close, in whichever order they and
 * the overlays that they were opened from are closed.
 * @internal
 */
@Injectable({ providedIn: 'root' })
export class FuiRestoreTargets {
  private readonly document = inject(DOCUMENT);
  /** Elements that get the focus back from the closed surfaces. */
  private readonly closed = new WeakMap<Element, HTMLElement | null>();

  /**
   * Remembers `target` for `surface` when it closes. Calls `restoreFocus` if the focus is lost then,
   * unlike when the user has moved it elsewhere. Must be called in a constructor.
   */
  track(
    surface: Signal<ElementRef<HTMLElement> | undefined>,
    target: () => HTMLElement | null,
    restoreFocus: () => void,
  ): void {
    afterRenderEffect({
      // Before the focus is restored by any of the overlays that close at the same time.
      earlyRead: (onCleanup) => {
        const element = surface()?.nativeElement;
        if (element) {
          // It may have been closed before and kept in the DOM.
          this.closed.delete(element);
          onCleanup(() => this.closed.set(element, target()));
        }
        return element;
      },
      // Before a dialog that opens at the same time remembers the focused element.
      write: (element, onCleanup) => {
        const closing = element();
        if (!closing) {
          return;
        }
        onCleanup(() => {
          const active = this.document.activeElement;
          if (!active || active === this.document.body || closing.contains(active)) {
            restoreFocus();
          }
        });
      },
    });
  }

  /** Returns `target`, or what replaces it when it is in a closed surface. */
  resolve(target: HTMLElement | null): HTMLElement | null {
    for (let element: Element | null = target; element; element = element.parentElement) {
      const replacement = this.closed.get(element);
      if (replacement !== undefined) {
        return this.resolve(replacement);
      }
    }
    return target;
  }
}
