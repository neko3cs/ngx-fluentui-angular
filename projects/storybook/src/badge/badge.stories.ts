import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { BadgeMatrix } from './badge-matrix';
import { BADGE_APPEARANCES, BADGE_COLORS, BADGE_SHAPES, BADGE_SIZES } from './badge-options';
import { BadgePlayground } from './badge-playground';
import {
  ReactBadgeMatrix,
  ReactBadgePlayground,
  type ReactBadgePlaygroundProps,
} from './badge.react';

const meta = preview.type<{ args: ReactBadgePlaygroundProps }>().meta({
  title: 'Badge',
  render: renderComparison({ react: ReactBadgePlayground, angular: BadgePlayground }),
  args: {
    text: '99+',
    appearance: 'filled',
    color: 'brand',
    shape: 'circular',
    size: 'medium',
  },
  argTypes: {
    text: { control: 'text' },
    appearance: { control: 'inline-radio', options: BADGE_APPEARANCES },
    color: { control: 'select', options: BADGE_COLORS },
    shape: { control: 'inline-radio', options: BADGE_SHAPES },
    size: { control: 'select', options: BADGE_SIZES },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactBadgeMatrix, angular: BadgeMatrix })({}),
});
