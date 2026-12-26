import { DOCUMENT } from '@angular/common';
import { effect, inject, provideEnvironmentInitializer } from '@angular/core';
import addonDocs from '@storybook/addon-docs';
import { applicationConfig, definePreview } from '@storybook/angular-vite';
import { FluentThemeService, provideFluentTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import {
  STORY_THEMES,
  comparisonDir,
  comparisonTheme,
  isStoryThemeKey,
} from '../src/comparison/comparison-settings';

export default definePreview({
  addons: [addonDocs()],
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    docs: {
      toc: true,
    },
    options: {
      storySort: {
        order: [
          'Concepts',
          ['Introduction', 'Quick Start', 'Theming', 'Signal Forms', 'Accessibility'],
          'Components',
          'Comparison',
        ],
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'Fluent 2 theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'webLight', title: 'Web Light' },
          { value: 'webDark', title: 'Web Dark' },
          { value: 'teamsLight', title: 'Teams Light' },
          { value: 'teamsDark', title: 'Teams Dark' },
          { value: 'teamsHighContrast', title: 'Teams High Contrast' },
        ],
        dynamicTitle: true,
      },
    },
    dir: {
      description: 'Text direction',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          { value: 'ltr', title: 'LTR' },
          { value: 'rtl', title: 'RTL' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'webLight', dir: 'ltr' },
  decorators: [
    applicationConfig({
      providers: [
        provideFluentTheme(),
        provideEnvironmentInitializer(() => {
          const themeService = inject(FluentThemeService);
          const doc = inject(DOCUMENT);
          effect(() => {
            themeService.setTheme(STORY_THEMES[comparisonTheme()]);
            doc.documentElement.dir = comparisonDir();
          });
        }),
      ],
    }),
    (story, { globals }) => {
      const theme = globals['theme'];
      comparisonTheme.set(isStoryThemeKey(theme) ? theme : 'webLight');
      comparisonDir.set(globals['dir'] === 'rtl' ? 'rtl' : 'ltr');
      return story();
    },
  ],
});
