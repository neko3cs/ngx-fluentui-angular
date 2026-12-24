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
  ] as const)('re-exports %s unchanged', (name) => {
    expect(theme[name]).toBe(fluentTokens[name]);
  });

  it('re-exports types usable with the theme API', () => {
    const partial: theme.PartialTheme = { colorNeutralBackground1: '#fff' };
    const full: theme.Theme = { ...theme.webLightTheme, ...partial };

    expect(theme.themeToCssVariables(full)).toMatchObject({ '--colorNeutralBackground1': '#fff' });
  });
});
