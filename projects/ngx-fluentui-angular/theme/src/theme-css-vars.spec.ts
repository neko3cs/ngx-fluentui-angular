import {
  teamsDarkTheme,
  teamsHighContrastTheme,
  teamsLightTheme,
  webDarkTheme,
  webLightTheme,
} from '@fluentui/tokens';
import {
  createThemeStyleRules,
  getThemeScopeId,
  isSafeCssValue,
  mergeTheme,
  themeToCssVariables,
} from './theme-css-vars';

describe('theme-css-vars', () => {
  it('converts defined theme tokens to CSS custom properties and skips undefined values', () => {
    const vars = themeToCssVariables({
      colorNeutralBackground1: '#ffffff',
      colorNeutralForeground1: '#242424',
      zIndexBackground: undefined,
    });

    expect(vars).toEqual({
      '--colorNeutralBackground1': '#ffffff',
      '--colorNeutralForeground1': '#242424',
    });
    expect('--zIndexBackground' in vars).toBe(false);
  });

  it('serializes a theme into sorted CSS rules preserving camelCase token names', () => {
    const css = createThemeStyleRules(
      {
        colorNeutralBackground1: '#ffffff',
        borderRadiusMedium: '4px',
      },
      ':root',
    );

    expect(css).toBe(':root{--borderRadiusMedium:4px;--colorNeutralBackground1:#ffffff;}');
  });

  it('returns an empty string for an empty theme', () => {
    expect(createThemeStyleRules({})).toBe('');
  });

  it('generates a deterministic scope id independent of key insertion order', () => {
    const idA = getThemeScopeId({
      colorNeutralBackground1: '#ffffff',
      borderRadiusMedium: '4px',
    });
    const idB = getThemeScopeId({
      borderRadiusMedium: '4px',
      colorNeutralBackground1: '#ffffff',
    });

    expect(idA).toMatch(/^fui-theme-[0-9a-z]+$/);
    expect(idA).toBe(idB);
    expect(getThemeScopeId({})).toBeNull();
  });

  it('accepts every defined token across official @fluentui/tokens themes', () => {
    for (const theme of [
      webLightTheme,
      webDarkTheme,
      teamsLightTheme,
      teamsDarkTheme,
      teamsHighContrastTheme,
    ]) {
      const definedKeys = Object.entries(theme).filter(([, value]) => value !== undefined);
      const vars = themeToCssVariables(theme);
      expect(Object.keys(vars).length).toBe(definedKeys.length);
    }
  });

  it('rejects invalid token keys and unsafe CSS values to prevent CSS injection', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      expect(isSafeCssValue('#ffffff')).toBe(true);
      expect(isSafeCssValue("'Segoe UI', -apple-system, sans-serif")).toBe(true);
      expect(isSafeCssValue('0 0 2px rgba(0, 0, 0, 0.12), 0 2px 4px rgba(0, 0, 0, 0.14)')).toBe(
        true,
      );

      expect(isSafeCssValue('red; } body { display: none')).toBe(false);
      expect(isSafeCssValue('red; color: blue')).toBe(false);
      expect(isSafeCssValue('\\(; } body { display: none } \\)')).toBe(false);
      expect(isSafeCssValue('url(() ; } body { display: none } )')).toBe(false);
      expect(isSafeCssValue('url(https://evil.example/bg.png)')).toBe(false);
      expect(isSafeCssValue('foo\\')).toBe(false);
      expect(isSafeCssValue('[unclosed')).toBe(false);
      expect(isSafeCssValue('a]b')).toBe(false);
      expect(isSafeCssValue('</style><script>alert(1)</script>')).toBe(false);
      expect(isSafeCssValue("'unclosed")).toBe(false);
      expect(isSafeCssValue('rgba(0, 0, 0, 0.5')).toBe(false);
      expect(isSafeCssValue('/* comment */ red')).toBe(false);
      expect(isSafeCssValue('red\nblue')).toBe(false);

      const unsafeTheme = {
        colorNeutralBackground1: '#ffffff',
        colorBrandBackground: 'red; } body { display: none',
        'bad key}': '#000000',
      } as Record<string, string>;

      const css = createThemeStyleRules(unsafeTheme, ':root');
      expect(css).toBe(':root{--colorNeutralBackground1:#ffffff;}');
    } finally {
      warnSpy.mockRestore();
    }
  });

  it('preserves base tokens when merging overrides containing undefined values', () => {
    const merged = mergeTheme(webLightTheme, {
      colorBrandBackground: '#123456',
      colorNeutralBackground1: undefined,
    });

    expect(merged.colorBrandBackground).toBe('#123456');
    expect(merged.colorNeutralBackground1).toBe(webLightTheme.colorNeutralBackground1);
  });
});
