import {
  type EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
} from '@angular/core';
import { type PartialTheme, webLightTheme } from '@fluentui/tokens';
import { FLUENT_INITIAL_THEME, FluentThemeService } from './fluent-theme.service';

/**
 * Configures the initial application-wide Fluent 2 theme and applies its CSS custom properties
 * during application initialization (including SSR / Prerendering).
 */
export function provideFluentTheme(theme: PartialTheme = webLightTheme): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: FLUENT_INITIAL_THEME, useValue: theme },
    provideEnvironmentInitializer(() => {
      inject(FluentThemeService);
    }),
  ]);
}
