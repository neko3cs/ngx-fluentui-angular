import { DOCUMENT } from '@angular/common';
import { CSP_NONCE, DestroyRef, Injectable, inject } from '@angular/core';
import type { PartialTheme } from '@fluentui/tokens';
import { createThemeStyleRules } from './theme-css-vars';

const SCOPED_THEME_STYLE_ATTR = 'data-fui-theme-scope';

interface ScopedStyleEntry {
  element: HTMLStyleElement;
  refCount: number;
  adopted: boolean;
}

/**
 * Internal reference-counted registry for subtree `<style data-fui-theme-scope="...">` elements.
 * Adopting SSR-rendered styles and tracking usage prevents DOM leaks when providers update or destroy.
 */
@Injectable({ providedIn: 'root' })
export class FluentScopedStyleRegistry {
  private readonly document = inject(DOCUMENT);
  private readonly nonce = inject(CSP_NONCE, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly entries = new Map<string, ScopedStyleEntry>();

  constructor() {
    this.destroyRef.onDestroy(() => {
      for (const entry of this.entries.values()) {
        entry.element.remove();
      }
      this.entries.clear();
    });
  }

  acquire(scopeId: string, theme: PartialTheme): void {
    const existingEntry = this.entries.get(scopeId);
    if (existingEntry) {
      existingEntry.refCount++;
      return;
    }

    const head = this.document?.head;
    if (!head) {
      return;
    }

    const css = createThemeStyleRules(theme, `[${SCOPED_THEME_STYLE_ATTR}="${scopeId}"]`);
    if (!css) {
      return;
    }

    const existingEl = head.querySelector<HTMLStyleElement>(
      `style[${SCOPED_THEME_STYLE_ATTR}="${scopeId}"]`,
    );

    if (existingEl) {
      if (existingEl.textContent !== css) {
        existingEl.textContent = css;
      }
      this.entries.set(scopeId, { element: existingEl, refCount: 1, adopted: true });
      return;
    }

    const styleEl = this.document.createElement('style');
    styleEl.setAttribute(SCOPED_THEME_STYLE_ATTR, scopeId);
    if (this.nonce) {
      styleEl.setAttribute('nonce', this.nonce);
    }
    styleEl.textContent = css;
    head.appendChild(styleEl);

    this.entries.set(scopeId, { element: styleEl, refCount: 1, adopted: false });
  }

  release(scopeId: string, releasingElement?: Element): void {
    const entry = this.entries.get(scopeId);
    if (!entry) {
      return;
    }

    entry.refCount--;
    if (entry.refCount > 0) {
      return;
    }

    if (!entry.adopted || !this.hasOtherConsumer(scopeId, releasingElement)) {
      entry.element.remove();
    }
    this.entries.delete(scopeId);
  }

  private hasOtherConsumer(scopeId: string, releasingElement?: Element): boolean {
    if (!this.document.body) {
      return false;
    }
    const matches = this.document.body.querySelectorAll(
      `[${SCOPED_THEME_STYLE_ATTR}="${scopeId}"]`,
    );
    for (let i = 0; i < matches.length; i++) {
      // CDK overlay panes only borrow the scope for as long as they are open; they must not
      // keep an otherwise unused SSR-adopted style alive.
      if (matches[i] !== releasingElement && !matches[i].classList.contains('cdk-overlay-pane')) {
        return true;
      }
    }
    return false;
  }
}
