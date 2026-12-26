import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { TabsMatrix } from './tabs-matrix';
import { TABS_APPEARANCES, TABS_SIZES } from './tabs-options';
import { TabsPlayground } from './tabs-playground';
import { ReactTabsMatrix, ReactTabsPlayground, type ReactTabsPlaygroundProps } from './tabs.react';

const meta = preview.type<{ args: ReactTabsPlaygroundProps }>().meta({
  title: 'Comparison/Tabs',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactTabsPlayground, angular: TabsPlayground }),
  args: {
    appearance: 'transparent',
    size: 'medium',
    vertical: false,
    disabled: false,
    selectTabOnFocus: false,
  },
  argTypes: {
    appearance: { control: 'select', options: TABS_APPEARANCES },
    size: { control: 'inline-radio', options: TABS_SIZES },
    vertical: { control: 'boolean' },
    disabled: { control: 'boolean' },
    selectTabOnFocus: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactTabsMatrix, angular: TabsMatrix })({}),
});
