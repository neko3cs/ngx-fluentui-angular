import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { SwatchPickerMatrix } from './swatch-picker-matrix';
import { SWATCH_SHAPES, SWATCH_SIZES, SWATCH_SPACINGS } from './swatch-picker-options';
import { SwatchPickerPlayground } from './swatch-picker-playground';
import {
  ReactSwatchPickerMatrix,
  ReactSwatchPickerPlayground,
  type ReactSwatchPickerPlaygroundProps,
} from './swatch-picker.react';

const meta = preview.type<{ args: ReactSwatchPickerPlaygroundProps }>().meta({
  title: 'SwatchPicker',
  render: renderComparison({
    react: ReactSwatchPickerPlayground,
    angular: SwatchPickerPlayground,
  }),
  args: {
    size: 'medium',
    shape: 'square',
    spacing: 'medium',
  },
  argTypes: {
    size: { control: 'select', options: SWATCH_SIZES },
    shape: { control: 'inline-radio', options: SWATCH_SHAPES },
    spacing: { control: 'inline-radio', options: SWATCH_SPACINGS },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () =>
    renderComparison({ react: ReactSwatchPickerMatrix, angular: SwatchPickerMatrix })({}),
});
