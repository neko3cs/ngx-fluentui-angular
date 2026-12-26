import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { MenuMatrix } from './menu-matrix';
import { MenuPlayground } from './menu-playground';
import { ReactMenuMatrix, ReactMenuPlayground, type ReactMenuPlaygroundProps } from './menu.react';

const meta = preview.type<{ args: ReactMenuPlaygroundProps }>().meta({
  title: 'Comparison/Menu',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactMenuPlayground, angular: MenuPlayground }),
  args: {
    inline: false,
    openOnHover: false,
    persistOnItemClick: false,
    hasIcons: false,
    hasCheckmarks: false,
    safeZone: true,
  },
  argTypes: {
    inline: { control: 'boolean' },
    openOnHover: { control: 'boolean' },
    persistOnItemClick: { control: 'boolean' },
    hasIcons: { control: 'boolean' },
    hasCheckmarks: { control: 'boolean' },
    safeZone: { control: 'boolean', description: 'Applies to the submenus' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactMenuMatrix, angular: MenuMatrix })({}),
});
