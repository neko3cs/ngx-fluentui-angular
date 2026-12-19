import { webLightTheme } from '@fluentui/tokens';
import { createThemeStyleRules, getThemeScopeId, themeToCssVariables } from './theme-css-vars';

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

  it('handles full official @fluentui/tokens themes', () => {
    const vars = themeToCssVariables(webLightTheme);
    expect(vars['--colorNeutralBackground1']).toBe(webLightTheme.colorNeutralBackground1);
    expect(vars['--fontFamilyBase']).toBe(webLightTheme.fontFamilyBase);
  });
});
