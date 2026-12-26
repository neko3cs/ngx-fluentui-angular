import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { DRAWER_POSITIONS, DRAWER_SIZES, DRAWER_TYPES } from './drawer-options';
import { DrawerPlayground } from './drawer-playground';
import { ReactDrawerPlayground, type ReactDrawerPlaygroundProps } from './drawer.react';

const meta = preview.type<{ args: ReactDrawerPlaygroundProps }>().meta({
  title: 'Comparison/Drawer',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactDrawerPlayground, angular: DrawerPlayground }),
  args: {
    type: 'overlay',
    position: 'start',
    size: 'small',
    separator: false,
    unmountOnClose: true,
    mountNode: true,
  },
  argTypes: {
    type: { control: 'select', options: DRAWER_TYPES },
    position: { control: 'select', options: DRAWER_POSITIONS },
    size: { control: 'select', options: DRAWER_SIZES },
    separator: { control: 'boolean', description: 'Applies to inline drawers' },
    unmountOnClose: { control: 'boolean' },
    mountNode: {
      control: 'boolean',
      description: 'Renders an overlay drawer in the panel instead of `<body>`',
    },
  },
});

export const Playground = meta.story();
