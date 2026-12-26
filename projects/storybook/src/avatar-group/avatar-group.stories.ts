import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { AvatarGroupMatrix } from './avatar-group-matrix';
import {
  AVATAR_GROUP_INDICATORS,
  AVATAR_GROUP_LAYOUTS,
  AVATAR_SIZES,
} from './avatar-group-options';
import { AvatarGroupPlayground } from './avatar-group-playground';
import {
  ReactAvatarGroupMatrix,
  ReactAvatarGroupPlayground,
  type ReactAvatarGroupPlaygroundProps,
} from './avatar-group.react';

const meta = preview.type<{ args: ReactAvatarGroupPlaygroundProps }>().meta({
  title: 'Comparison/AvatarGroup',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactAvatarGroupPlayground, angular: AvatarGroupPlayground }),
  args: { layout: 'spread', size: 32, indicator: undefined },
  argTypes: {
    layout: { control: 'select', options: AVATAR_GROUP_LAYOUTS },
    size: { control: 'select', options: AVATAR_SIZES },
    indicator: { control: 'select', options: AVATAR_GROUP_INDICATORS },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactAvatarGroupMatrix, angular: AvatarGroupMatrix })({}),
});
