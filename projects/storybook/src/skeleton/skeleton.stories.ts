import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { SkeletonMatrix } from './skeleton-matrix';
import {
  SKELETON_ANIMATIONS,
  SKELETON_APPEARANCES,
  SKELETON_SHAPES,
  SKELETON_SIZES,
} from './skeleton-options';
import { SkeletonPlayground } from './skeleton-playground';
import {
  ReactSkeletonMatrix,
  ReactSkeletonPlayground,
  type ReactSkeletonPlaygroundProps,
} from './skeleton.react';

const meta = preview.type<{ args: ReactSkeletonPlaygroundProps }>().meta({
  title: 'Skeleton',
  render: renderComparison({ react: ReactSkeletonPlayground, angular: SkeletonPlayground }),
  args: {
    animation: 'wave',
    appearance: 'opaque',
    shape: 'rectangle',
    size: 32,
  },
  argTypes: {
    animation: { control: 'inline-radio', options: SKELETON_ANIMATIONS },
    appearance: { control: 'inline-radio', options: SKELETON_APPEARANCES },
    shape: { control: 'inline-radio', options: SKELETON_SHAPES },
    size: { control: 'select', options: SKELETON_SIZES },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactSkeletonMatrix, angular: SkeletonMatrix })({}),
});
