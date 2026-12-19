import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, InjectionToken, computed, inject, signal } from '@angular/core';
import { type PartialTheme, webLightTheme } from '@fluentui/tokens';
import { createThemeStyleRules, getThemeScopeId, themeToCssVariables } from './theme-css-vars';

/** Internal token carrying the initial theme configured via `provideFluentTheme()`. */
export const FLUENT_INITIAL_THEME = new InjectionToken<PartialTheme>('FLUENT_INITIAL_THEME');

const ROOT_THEME_STYLE_ATTR = 'data-fui-theme';
const ROOT_THEME_STYLE_VALUE = 'root';
const SCOPED_THEME_STYLE_ATTR = 'data-fui-theme-scope';

/**
 * Manages the active application-wide Fluent 2 theme using Signals and
 * applies its tokens to `DOCUMENT` as `:root` CSS custom properties (SSR-safe).
 */
@Injectable({ providedIn: 'root' })
export class FluentThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly _theme = signal<PartialTheme>(
    inject(FLUENT_INITIAL_THEME, { optional: true }) ?? webLightTheme,
  );
  private rootStyleElement: HTMLStyleElement | null = null;
  private ownsRootStyleElement = false;
  private readonly ownedScopedStyles = new Map<string, HTMLStyleElement>();

  /** Current active theme object. */
  readonly theme = this._theme.asReadonly();

  /** Current active theme tokens formatted as `--<tokenName>` CSS custom properties. */
  readonly cssVariables = computed(() => themeToCssVariables(this._theme()));

  constructor() {
    this.syncDocumentTheme(this._theme());
    this.destroyRef.onDestroy(() => {
      if (this.ownsRootStyleElement && this.rootStyleElement) {
        this.rootStyleElement.remove();
        this.rootStyleElement = null;
      }
      for (const el of this.ownedScopedStyles.values()) {
        el.remove();
      }
      this.ownedScopedStyles.clear();
    });
  }

  /** Replaces the active application-wide theme and updates document CSS custom properties. */
  setTheme(theme: PartialTheme): void {
    this._theme.set(theme);
    this.syncDocumentTheme(theme);
  }

  /** Merges partial token overrides into the active theme. */
  patchTheme(overrides: PartialTheme): void {
    this.setTheme({ ...this._theme(), ...overrides });
  }

  /**
   * Ensures a `<style>` rule exists in `DOCUMENT.head` for a subtree theme override
   * and returns its deterministic `data-fui-theme-scope` attribute value.
   * Using `<style>` preserves camelCase CSS custom property names in SSR (Domino) and browsers.
   */
  registerScopedTheme(theme: PartialTheme): string | null {
    const scopeId = getThemeScopeId(theme);
    if (!scopeId) {
      return null;
    }

    const head = this.document?.head;
    if (!head) {
      return scopeId;
    }

    const existing = head.querySelector<HTMLStyleElement>(
      `style[${SCOPED_THEME_STYLE_ATTR}="${scopeId}"]`,
    );
    if (!existing) {
      const styleEl = this.document.createElement('style');
      styleEl.setAttribute(SCOPED_THEME_STYLE_ATTR, scopeId);
      styleEl.textContent = createThemeStyleRules(
        theme,
        `[${SCOPED_THEME_STYLE_ATTR}="${scopeId}"]`,
      );
      head.appendChild(styleEl);
      this.ownedScopedStyles.set(scopeId, styleEl);
    }

    return scopeId;
  }

  private syncDocumentTheme(theme: PartialTheme): void {
    const head = this.document?.head;
    if (!head) {
      return;
    }

    if (!this.rootStyleElement) {
      const existing = head.querySelector<HTMLStyleElement>(
        `style[${ROOT_THEME_STYLE_ATTR}="${ROOT_THEME_STYLE_VALUE}"]`,
      );
      if (existing) {
        this.rootStyleElement = existing;
      } else {
        const created = this.document.createElement('style');
        created.setAttribute(ROOT_THEME_STYLE_ATTR, ROOT_THEME_STYLE_VALUE);
        head.appendChild(created);
        this.rootStyleElement = created;
        this.ownsRootStyleElement = true;
      }
    }

    this.rootStyleElement.textContent = createThemeStyleRules(theme, ':root');
  }
}
