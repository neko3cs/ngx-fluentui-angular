import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { RatingMatrix } from './rating-matrix';
import { RATING_COLORS, RATING_SIZES, RATING_STEPS } from './rating-options';
import { RatingPlayground } from './rating-playground';
import {
  ReactRatingMatrix,
  ReactRatingPlayground,
  type ReactRatingPlaygroundProps,
} from './rating.react';

const meta = preview.type<{ args: ReactRatingPlaygroundProps }>().meta({
  title: 'Rating',
  render: renderComparison({ react: ReactRatingPlayground, angular: RatingPlayground }),
  args: {
    value: 3.5,
    max: 5,
    step: 0.5,
    size: 'extra-large',
    color: 'neutral',
  },
  argTypes: {
    value: { control: { type: 'number', min: 0, max: 10, step: 0.5 } },
    max: { control: { type: 'number', min: 1, max: 10, step: 1 } },
    step: { control: 'inline-radio', options: RATING_STEPS },
    size: { control: 'select', options: RATING_SIZES },
    color: { control: 'inline-radio', options: RATING_COLORS },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactRatingMatrix, angular: RatingMatrix })({}),
});
