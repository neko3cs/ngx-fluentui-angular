import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { TagPickerMatrix } from './tag-picker-matrix';
import { TAG_PICKER_APPEARANCES, TAG_PICKER_SIZES } from './tag-picker-options';
import { TagPickerPlayground } from './tag-picker-playground';
import {
  ReactTagPickerMatrix,
  ReactTagPickerPlayground,
  type ReactTagPickerPlaygroundProps,
} from './tag-picker.react';

const meta = preview.type<{ args: ReactTagPickerPlaygroundProps }>().meta({
  title: 'TagPicker',
  render: renderComparison({ react: ReactTagPickerPlayground, angular: TagPickerPlayground }),
  args: {
    appearance: 'outline',
    size: 'medium',
    disabled: false,
    noPopover: false,
  },
  argTypes: {
    appearance: { control: 'select', options: TAG_PICKER_APPEARANCES },
    size: { control: 'inline-radio', options: TAG_PICKER_SIZES },
    disabled: { control: 'boolean' },
    noPopover: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactTagPickerMatrix, angular: TagPickerMatrix })({}),
});
