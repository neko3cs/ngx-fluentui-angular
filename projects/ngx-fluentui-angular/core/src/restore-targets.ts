import {
  DOCUMENT,
  type ElementRef,
  Injectable,
  type Signal,
  afterRenderEffect,
  inject,
} from '@angular/core';

/** Limits the elements that a surface keeps alive. */
const MAX_TARGETS = 5;

/**
 * Coordinates which element gets the focus back when overlays close, in whichever order they and
 * the overlays that they were opened from are closed.
 * @internal
 */
@Injectable({ providedIn: 'root' })
export class FuiRestoreTargets {
  private readonly document = inject(DOCUMENT);
  private readonly closed = new WeakSet<Element>();
  /**
   * Elements that get the focus back from the surfaces, the latest one first. Surfaces that stay in
   * the DOM can have been opened from each other, where the latest ones alone lead back to them.
   */
  private readonly targets = new WeakMap<Element, readonly HTMLElement[]>();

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
          onCleanup(() => this.close(element, target()));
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
    return this.find(target, new Set());
  }

  private close(surface: Element, target: HTMLElement | null): void {
    this.closed.add(surface);
    if (target) {
      const previous = this.targets.get(surface) ?? [];
      this.targets.set(
        surface,
        [target, ...previous.filter((element) => element !== target)].slice(0, MAX_TARGETS),
      );
    }
  }

  private find(target: HTMLElement | null, visited: Set<Element>): HTMLElement | null {
    let surface: Element | null = target;
    while (surface && !this.closed.has(surface)) {
      surface = surface.parentElement;
    }
    if (!surface) {
      return target;
    }
    if (!visited.has(surface)) {
      visited.add(surface);
      for (const next of this.targets.get(surface) ?? []) {
        const found = this.find(next, visited);
        if (found) {
          return found;
        }
      }
    }
    return null;
  }
}
