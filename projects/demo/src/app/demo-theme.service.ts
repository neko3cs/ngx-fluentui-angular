import { Injectable, computed, inject, signal } from '@angular/core';
import { type Theme, teamsHighContrastTheme, webDarkTheme, webLightTheme } from '@fluentui/tokens';
import { FluentThemeService } from '@neko3cs/ngx-fluentui-angular/theme';

export type DemoThemeKey = 'light' | 'dark' | 'high-contrast';

export const DEMO_THEMES: readonly { key: DemoThemeKey; label: string; theme: Theme }[] = [
  { key: 'light', label: 'Light', theme: webLightTheme },
  { key: 'dark', label: 'Dark', theme: webDarkTheme },
  { key: 'high-contrast', label: 'High Contrast', theme: teamsHighContrastTheme },
];

/** Manages the global demo theme on top of `FluentThemeService`. */
@Injectable({ providedIn: 'root' })
export class DemoThemeService {
  private readonly themeService = inject(FluentThemeService);
  private readonly _key = signal<DemoThemeKey>('light');

  readonly key = this._key.asReadonly();
  readonly themes = DEMO_THEMES;

  /** Theme used for nested previews: dark on light, light on dark / high contrast. */
  readonly invertedTheme = computed<Theme>(() =>
    this._key() === 'light' ? webDarkTheme : webLightTheme,
  );
  readonly invertedLabel = computed(() => (this._key() === 'light' ? 'Web Dark' : 'Web Light'));

  select(key: DemoThemeKey): void {
    const entry = DEMO_THEMES.find((t) => t.key === key);
    if (!entry) {
      return;
    }
    this._key.set(key);
    this.themeService.setTheme(entry.theme);
  }
}
