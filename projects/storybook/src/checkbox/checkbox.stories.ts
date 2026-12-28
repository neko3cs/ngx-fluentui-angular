import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { CheckboxMatrix } from './checkbox-matrix';
import { CHECKBOX_LABEL_POSITIONS, CHECKBOX_SHAPES, CHECKBOX_SIZES } from './checkbox-options';
import { CheckboxPlayground } from './checkbox-playground';
import {
  ReactCheckboxMatrix,
  ReactCheckboxPlayground,
  type ReactCheckboxPlaygroundProps,
} from './checkbox.react';

const meta = preview.type<{ args: ReactCheckboxPlaygroundProps }>().meta({
  title: 'Checkbox',
  render: renderComparison({ react: ReactCheckboxPlayground, angular: CheckboxPlayground }),
  args: {
    label: 'Checkbox',
    size: 'medium',
    shape: 'square',
    labelPosition: 'after',
    indeterminate: false,
    disabled: false,
  },
  argTypes: {
    label: { control: 'text' },
    size: { control: 'inline-radio', options: CHECKBOX_SIZES },
    shape: { control: 'inline-radio', options: CHECKBOX_SHAPES },
    labelPosition: { control: 'inline-radio', options: CHECKBOX_LABEL_POSITIONS },
    indeterminate: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactCheckboxMatrix, angular: CheckboxMatrix })({}),
});
