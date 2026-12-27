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
  it('定義済みのテーマトークンを CSS カスタムプロパティへ変換し、undefined 値はスキップする', () => {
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

  it('camelCase のトークン名を保持したままテーマをソート済み CSS ルールへシリアライズする', () => {
    const css = createThemeStyleRules(
      {
        colorNeutralBackground1: '#ffffff',
        borderRadiusMedium: '4px',
      },
      ':root',
    );

    expect(css).toBe(':root{--borderRadiusMedium:4px;--colorNeutralBackground1:#ffffff;}');
  });

  it('空のテーマを渡した場合は空文字列を返す', () => {
    expect(createThemeStyleRules({})).toBe('');
  });

  it('キーの挿入順に依存しない決定的な scope ID を生成する', () => {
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

  it('公式 @fluentui/tokens テーマのすべての定義済みトークンを受け入れる', () => {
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

  it('CSS インジェクション防止のため不正なトークンキーと危険な CSS 値を拒否する', () => {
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

  it('undefined 値を含む上書きオブジェクトをマージしてもベースとなるトークンを保持する', () => {
    const merged = mergeTheme(webLightTheme, {
      colorBrandBackground: '#123456',
      colorNeutralBackground1: undefined,
    });

    expect(merged.colorBrandBackground).toBe('#123456');
    expect(merged.colorNeutralBackground1).toBe(webLightTheme.colorNeutralBackground1);
  });
});
