import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { ButtonMatrix } from './button-matrix';
import { BUTTON_APPEARANCES, BUTTON_CONTENTS, BUTTON_SHAPES, BUTTON_SIZES } from './button-options';
import { ButtonPlayground } from './button-playground';
import {
  ReactButtonMatrix,
  ReactButtonPlayground,
  type ReactButtonPlaygroundProps,
} from './button.react';

const meta = preview.type<{ args: ReactButtonPlaygroundProps }>().meta({
  title: 'Comparison/Button',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactButtonPlayground, angular: ButtonPlayground }),
  args: {
    label: 'Button',
    content: 'text',
    appearance: 'secondary',
    size: 'medium',
    shape: 'rounded',
    iconPosition: 'before',
    disabled: false,
    disabledFocusable: false,
  },
  argTypes: {
    label: { control: 'text' },
    content: { control: 'inline-radio', options: BUTTON_CONTENTS },
    appearance: { control: 'select', options: BUTTON_APPEARANCES },
    size: { control: 'inline-radio', options: BUTTON_SIZES },
    shape: { control: 'inline-radio', options: BUTTON_SHAPES },
    iconPosition: { control: 'inline-radio', options: ['before', 'after'] },
    disabled: { control: 'boolean' },
    disabledFocusable: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactButtonMatrix, angular: ButtonMatrix })({}),
});
