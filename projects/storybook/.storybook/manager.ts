import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'ngx-fluentui-angular',
    brandUrl: 'https://github.com/neko3cs/ngx-fluentui-angular',
    brandTarget: '_blank',
    colorPrimary: '#0f6cbd',
    colorSecondary: '#0f6cbd',
  }),
});
