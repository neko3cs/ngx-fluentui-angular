import {
  type EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
} from '@angular/core';
import { type Theme, webLightTheme } from '@fluentui/tokens';
import { FLUENT_INITIAL_THEME, FluentThemeService } from './fluent-theme.service';

/**
 * Configures the initial application-wide Fluent 2 theme and applies its CSS custom properties
 * during root application initialization (including SSR / Prerendering).
 *
 * Register this in root `ApplicationConfig.providers` only (pass the same initial theme on
 * server and client to avoid hydration flicker); use `FluentProvider` for subtree overrides.
 */
export function provideFluentTheme(theme: Theme = webLightTheme): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: FLUENT_INITIAL_THEME, useValue: theme },
    provideEnvironmentInitializer(() => {
      inject(FluentThemeService);
    }),
  ]);
}
