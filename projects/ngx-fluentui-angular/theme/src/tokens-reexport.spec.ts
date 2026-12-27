import * as fluentTokens from '@fluentui/tokens';
import * as theme from '../public-api';

describe('@fluentui/tokens re-exports', () => {
  it.each([
    'webLightTheme',
    'webDarkTheme',
    'teamsLightTheme',
    'teamsDarkTheme',
    'teamsHighContrastTheme',
    'tokens',
    'createLightTheme',
    'createDarkTheme',
    'createTeamsDarkTheme',
    'createHighContrastTheme',
  ] as const)('%s をそのまま再エクスポートする', (name) => {
    expect(theme[name]).toBe(fluentTokens[name]);
  });

  it('テーマ API で利用可能な型を再エクスポートする', () => {
    const partial: theme.PartialTheme = { colorNeutralBackground1: '#fff' };
    const full: theme.Theme = { ...theme.webLightTheme, ...partial };

    expect(theme.themeToCssVariables(full)).toMatchObject({ '--colorNeutralBackground1': '#fff' });
  });
});
