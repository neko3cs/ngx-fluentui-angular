import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { NavMatrix } from './nav-matrix';
import { NAV_DENSITIES } from './nav-options';
import { NavPlayground } from './nav-playground';
import { ReactNavMatrix, ReactNavPlayground, type ReactNavPlaygroundProps } from './nav.react';

const meta = preview.type<{ args: ReactNavPlaygroundProps }>().meta({
  title: 'Nav',
  render: renderComparison({ react: ReactNavPlayground, angular: NavPlayground }),
  args: {
    density: 'medium',
    multiple: false,
    open: true,
  },
  argTypes: {
    density: { control: 'inline-radio', options: NAV_DENSITIES },
    multiple: { control: 'boolean' },
    open: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactNavMatrix, angular: NavMatrix })({}),
});
