/*
 * Public API Surface of @neko3cs/ngx-fluentui-angular/theme
 */

export { FLUENT_SUBTREE_THEME, FluentProvider } from './src/fluent-provider';
export {
  FLUENT_OVERLAY_PARENT,
  type FluentOverlayParent,
  FluentOverlayTheme,
  bindFluentOverlayTheme,
} from './src/fluent-overlay-theme';
export { FLUENT_THEME_SCOPE } from './src/fluent-theme-scope';
export { FluentThemeService } from './src/fluent-theme.service';
export { provideFluentTheme } from './src/provide-fluent-theme';
export { createThemeStyleRules, getThemeScopeId, themeToCssVariables } from './src/theme-css-vars';

export {
  createDarkTheme,
  createHighContrastTheme,
  createLightTheme,
  createTeamsDarkTheme,
  teamsDarkTheme,
  teamsHighContrastTheme,
  teamsLightTheme,
  tokens,
  webDarkTheme,
  webLightTheme,
} from '@fluentui/tokens';
export type { BrandVariants, PartialTheme, Theme } from '@fluentui/tokens';
