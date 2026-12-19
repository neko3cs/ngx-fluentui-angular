import { DOCUMENT } from '@angular/common';
import {
  CSP_NONCE,
  DestroyRef,
  Injectable,
  InjectionToken,
  computed,
  inject,
  signal,
} from '@angular/core';
import { type PartialTheme, type Theme, webLightTheme } from '@fluentui/tokens';
import { createThemeStyleRules, mergeTheme, themeToCssVariables } from './theme-css-vars';

/** Internal token carrying the initial root theme configured via `provideFluentTheme()`. */
export const FLUENT_INITIAL_THEME = new InjectionToken<Theme>('FLUENT_INITIAL_THEME');

const ROOT_THEME_STYLE_ATTR = 'data-fui-theme';
const ROOT_THEME_STYLE_VALUE = 'root';

/**
 * Manages the active application-wide Fluent 2 theme using Signals and
 * applies its tokens to `DOCUMENT` as `:root` CSS custom properties (SSR-safe).
 */
@Injectable({ providedIn: 'root' })
export class FluentThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly nonce = inject(CSP_NONCE, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly _theme = signal<Theme>(
    inject(FLUENT_INITIAL_THEME, { optional: true }) ?? webLightTheme,
  );
  private rootStyleElement: HTMLStyleElement | null = null;
  private ownsRootStyleElement = false;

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
    });
  }

  /** Replaces the active application-wide theme and updates document CSS custom properties. */
  setTheme(theme: Theme): void {
    this._theme.set(theme);
    this.syncDocumentTheme(theme);
  }

  /** Merges defined partial token overrides into the active theme. */
  patchTheme(overrides: PartialTheme): void {
    this.setTheme(mergeTheme(this._theme(), overrides));
  }

  private syncDocumentTheme(theme: Theme): void {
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
        if (this.nonce) {
          created.setAttribute('nonce', this.nonce);
        }
        head.appendChild(created);
        this.rootStyleElement = created;
        this.ownsRootStyleElement = true;
      }
    }

    const css = createThemeStyleRules(theme, ':root');
    if (this.rootStyleElement.textContent !== css) {
      this.rootStyleElement.textContent = css;
    }
  }
}
