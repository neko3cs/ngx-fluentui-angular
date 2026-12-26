import { signal } from '@angular/core';
import {
  type Theme,
  teamsDarkTheme,
  teamsHighContrastTheme,
  teamsLightTheme,
  webDarkTheme,
  webLightTheme,
} from '@neko3cs/ngx-fluentui-angular/theme';

export type StoryThemeKey =
  | 'webLight'
  | 'webDark'
  | 'teamsLight'
  | 'teamsDark'
  | 'teamsHighContrast';

export const STORY_THEMES: Record<StoryThemeKey, Theme> = {
  webLight: webLightTheme,
  webDark: webDarkTheme,
  teamsLight: teamsLightTheme,
  teamsDark: teamsDarkTheme,
  teamsHighContrast: teamsHighContrastTheme,
};

export function isStoryThemeKey(value: unknown): value is StoryThemeKey {
  return typeof value === 'string' && value in STORY_THEMES;
}

/** Theme selected in the Storybook toolbar. */
export const comparisonTheme = signal<StoryThemeKey>('webLight');

/** Text direction selected in the Storybook toolbar. */
export const comparisonDir = signal<'ltr' | 'rtl'>('ltr');
