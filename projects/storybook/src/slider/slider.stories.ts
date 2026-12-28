import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { SliderMatrix } from './slider-matrix';
import { SLIDER_SIZES } from './slider-options';
import { SliderPlayground } from './slider-playground';
import {
  ReactSliderMatrix,
  ReactSliderPlayground,
  type ReactSliderPlaygroundProps,
} from './slider.react';

const meta = preview.type<{ args: ReactSliderPlaygroundProps }>().meta({
  title: 'Slider',
  render: renderComparison({ react: ReactSliderPlayground, angular: SliderPlayground }),
  args: {
    size: 'medium',
    vertical: false,
    min: 0,
    max: 100,
    step: 0,
    disabled: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: SLIDER_SIZES },
    vertical: { control: 'boolean' },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    disabled: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactSliderMatrix, angular: SliderMatrix })({}),
});
