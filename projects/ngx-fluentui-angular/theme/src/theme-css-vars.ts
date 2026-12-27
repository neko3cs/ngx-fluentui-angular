import { isDevMode } from '@angular/core';
import type { PartialTheme } from '@fluentui/tokens';

const VALID_TOKEN_KEY_PATTERN = /^[A-Za-z0-9_-]+$/;

/**
 * Validates that a CSS custom property value cannot break out of a CSS declaration block.
 * Themes must still come from trusted inputs; this guards against accidental or untrusted
 * CSS injection when serializing into `<style>` elements.
 */
export function isSafeCssValue(value: string): boolean {
  if (
    /[\r\n\0;{}\\]/.test(value) ||
    /<\/style/i.test(value) ||
    /\burl\s*\(/i.test(value) ||
    value.includes('/*') ||
    value.includes('*/')
  ) {
    return false;
  }

  let quote: "'" | '"' | null = null;
  let parenDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < value.length; i++) {
    const ch = value[i];

    if (quote) {
      if (ch === quote) {
        quote = null;
      }
      continue;
    }

    if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (ch === '(') {
      parenDepth++;
    } else if (ch === ')') {
      parenDepth--;
      if (parenDepth < 0) {
        return false;
      }
    } else if (ch === '[') {
      bracketDepth++;
    } else if (ch === ']') {
      bracketDepth--;
      if (bracketDepth < 0) {
        return false;
      }
    }
  }

  return quote === null && parenDepth === 0 && bracketDepth === 0;
}

/**
 * Returns a shallow copy of `base` with defined entries from `overrides` merged on top.
 * `undefined` entries in `overrides` are skipped so inherited theme tokens are preserved.
 */
export function mergeTheme<T extends PartialTheme>(base: T, overrides: PartialTheme): T {
  const merged = { ...base } as Record<string, string | number | undefined>;

  for (const [token, value] of Object.entries(overrides)) {
    if (value !== undefined) {
      merged[token] = value;
    }
  }

  return merged as unknown as T;
}

/**
 * Converts a Fluent 2 theme object into a map of CSS custom properties (`--<tokenName>`).
 * Invalid keys or unsafe CSS values are omitted (with a warning in development mode).
 */
export function themeToCssVariables(theme: PartialTheme): Record<string, string> {
  const vars: Record<string, string> = {};

  for (const [token, rawValue] of Object.entries(theme)) {
    if (rawValue === undefined) {
      continue;
    }
    const value = String(rawValue);
    if (!isValidThemeEntry(token, value)) {
      continue;
    }
    vars[`--${token}`] = value;
  }

  return vars;
}

/**
 * Serializes a Fluent 2 theme object into a CSS rule string suitable for `<style>` injection.
 */
export function createThemeStyleRules(theme: PartialTheme, selector = ':root'): string {
  const declarations = serializeThemeDeclarations(theme);
  return declarations ? `${selector}{${declarations}}` : '';
}

/**
 * Computes a deterministic scope identifier (`fui-theme-<hash>`) for a theme object
 * so SSR and client hydration share the exact same attribute and `<style>` rule.
 */
export function getThemeScopeId(theme: PartialTheme): string | null {
  const declarations = serializeThemeDeclarations(theme);
  if (!declarations) {
    return null;
  }

  let hash = 0x811c9dc5;
  for (let i = 0; i < declarations.length; i++) {
    hash ^= declarations.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }

  return `fui-theme-${(hash >>> 0).toString(36)}`;
}

function serializeThemeDeclarations(theme: PartialTheme): string {
  const entries: [string, string][] = [];

  for (const [token, rawValue] of Object.entries(theme)) {
    if (rawValue === undefined) {
      continue;
    }
    const value = String(rawValue);
    if (!isValidThemeEntry(token, value)) {
      continue;
    }
    entries.push([token, value]);
  }

  entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));

  return entries.map(([token, value]) => `--${token}:${value};`).join('');
}

function isValidThemeEntry(token: string, value: string): boolean {
  if (!VALID_TOKEN_KEY_PATTERN.test(token)) {
    if (isDevMode()) {
      console.warn(`[ngx-fluentui-angular/theme] Ignored invalid theme token key: "${token}".`);
    }
    return false;
  }

  if (!isSafeCssValue(value)) {
    if (isDevMode()) {
      console.warn(`[ngx-fluentui-angular/theme] Ignored unsafe CSS value for token "${token}".`);
    }
    return false;
  }

  return true;
}
