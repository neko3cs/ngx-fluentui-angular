import type { PartialTheme } from '@fluentui/tokens';

/**
 * Converts a Fluent 2 theme object into a map of CSS custom properties (`--<tokenName>`).
 */
export function themeToCssVariables(theme: PartialTheme): Record<string, string> {
  const vars: Record<string, string> = {};

  for (const [token, value] of Object.entries(theme)) {
    if (value !== undefined) {
      vars[`--${token}`] = String(value);
    }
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
  return Object.entries(theme)
    .filter(([, value]) => value !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([token, value]) => `--${token}:${String(value)};`)
    .join('');
}
