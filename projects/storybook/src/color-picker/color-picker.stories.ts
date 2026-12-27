import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { ColorPickerMatrix } from './color-picker-matrix';
import { COLOR_PICKER_SHAPES } from './color-picker-options';
import { ColorPickerPlayground } from './color-picker-playground';
import {
  ReactColorPickerMatrix,
  ReactColorPickerPlayground,
  type ReactColorPickerPlaygroundProps,
} from './color-picker.react';

const meta = preview.type<{ args: ReactColorPickerPlaygroundProps }>().meta({
  title: 'ColorPicker',
  render: renderComparison({
    react: ReactColorPickerPlayground,
    angular: ColorPickerPlayground,
  }),
  args: {
    shape: 'rounded',
    transparency: false,
  },
  argTypes: {
    shape: { control: 'inline-radio', options: COLOR_PICKER_SHAPES },
    transparency: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactColorPickerMatrix, angular: ColorPickerMatrix })({}),
});
