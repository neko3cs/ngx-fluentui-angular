import { defineMain } from '@storybook/angular-vite/node';
import { fileURLToPath } from 'node:url';
import { mergeConfig } from 'vite';

const fromHere = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineMain({
  stories: ['../src/**/*.mdx', '../src/**/*.stories.ts'],
  storySorts: [
    {
      order: [
        'Concepts',
        ['Introduction', 'Quick Start', 'Theming', 'Signal Forms', 'Accessibility'],
        'Components',
        ['*'],
        'Comparison',
        ['*'],
      ],
    },
  ],
  addons: ['@storybook/addon-docs'],
  staticDirs: ['../public'],
  framework: {
    name: '@storybook/angular-vite',
    options: {
      compodoc: false,
      tsconfig: fromHere('../tsconfig.json'),
    },
  },
  core: { disableTelemetry: true },
  viteFinal: (config) =>
    mergeConfig(config, {
      resolve: {
        // Use the library sources. The root tsconfig.json maps these imports to `dist/`, which would
        // require `npm run build:lib` after every edit.
        alias: [
          {
            find: /^@neko3cs\/ngx-fluentui-angular\/(.+)$/,
            replacement: `${fromHere('../../ngx-fluentui-angular')}/$1/public-api.ts`,
          },
        ],
      },
      build: {
        rolldownOptions: {
          // `@fluentui/react-components` has `'use client'` in every module, which has no effect here.
          checks: { moduleLevelDirective: false },
        },
      },
    }),
});
