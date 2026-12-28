import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { AvatarMatrix } from './avatar-matrix';
import {
  AVATAR_ACTIVES,
  AVATAR_ACTIVE_APPEARANCES,
  AVATAR_COLORS,
  AVATAR_PRESENCES,
  AVATAR_SHAPES,
  AVATAR_SIZES,
} from './avatar-options';
import { AvatarPlayground } from './avatar-playground';
import {
  ReactAvatarMatrix,
  ReactAvatarPlayground,
  type ReactAvatarPlaygroundProps,
} from './avatar.react';

const meta = preview.type<{ args: ReactAvatarPlaygroundProps }>().meta({
  title: 'Avatar',
  render: renderComparison({ react: ReactAvatarPlayground, angular: AvatarPlayground }),
  args: {
    name: 'Katri Athokas',
    initials: '',
    size: 32,
    shape: 'circular',
    color: 'neutral',
    presence: 'none',
    outOfOffice: false,
    active: 'unset',
    activeAppearance: 'ring',
  },
  argTypes: {
    name: { control: 'text' },
    initials: { control: 'text' },
    size: { control: 'select', options: AVATAR_SIZES },
    shape: { control: 'inline-radio', options: AVATAR_SHAPES },
    color: { control: 'select', options: AVATAR_COLORS },
    presence: { control: 'select', options: AVATAR_PRESENCES },
    outOfOffice: { control: 'boolean' },
    active: { control: 'inline-radio', options: AVATAR_ACTIVES },
    activeAppearance: { control: 'inline-radio', options: AVATAR_ACTIVE_APPEARANCES },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactAvatarMatrix, angular: AvatarMatrix })({}),
});
