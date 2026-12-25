import { applicationConfig, definePreview } from '@storybook/angular-vite';
import { provideFluentTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { comparisonDir, comparisonTheme } from '../src/comparison/comparison-settings';

export default definePreview({
  addons: [],
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true },
  },
  globalTypes: {
    theme: {
      description: 'Theme of both versions',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    dir: {
      description: 'Text direction of both versions',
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
  initialGlobals: { theme: 'light', dir: 'ltr' },
  decorators: [
    applicationConfig({ providers: [provideFluentTheme()] }),
    (story, { globals }) => {
      comparisonTheme.set(globals['theme'] === 'dark' ? 'dark' : 'light');
      comparisonDir.set(globals['dir'] === 'rtl' ? 'rtl' : 'ltr');
      return story();
    },
  ],
});
