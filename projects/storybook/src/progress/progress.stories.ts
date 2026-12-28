import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { ProgressMatrix } from './progress-matrix';
import { PROGRESS_COLORS, PROGRESS_SHAPES, PROGRESS_THICKNESSES } from './progress-options';
import { ProgressPlayground } from './progress-playground';
import {
  ReactProgressMatrix,
  ReactProgressPlayground,
  type ReactProgressPlaygroundProps,
} from './progress.react';

const meta = preview.type<{ args: ReactProgressPlaygroundProps }>().meta({
  title: 'ProgressBar',
  render: renderComparison({ react: ReactProgressPlayground, angular: ProgressPlayground }),
  args: {
    indeterminate: false,
    value: 0.5,
    thickness: 'medium',
    shape: 'rounded',
    color: 'brand',
  },
  argTypes: {
    indeterminate: { control: 'boolean' },
    value: { control: { type: 'range', min: 0, max: 1, step: 0.1 } },
    thickness: { control: 'inline-radio', options: PROGRESS_THICKNESSES },
    shape: { control: 'inline-radio', options: PROGRESS_SHAPES },
    color: { control: 'inline-radio', options: PROGRESS_COLORS },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactProgressMatrix, angular: ProgressMatrix })({}),
});
