import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { SpinButtonMatrix } from './spinbutton-matrix';
import { SPINBUTTON_APPEARANCES, SPINBUTTON_SIZES } from './spinbutton-options';
import { SpinButtonPlayground } from './spinbutton-playground';
import {
  ReactSpinButtonMatrix,
  ReactSpinButtonPlayground,
  type ReactSpinButtonPlaygroundProps,
} from './spinbutton.react';

const meta = preview.type<{ args: ReactSpinButtonPlaygroundProps }>().meta({
  title: 'SpinButton',
  render: renderComparison({ react: ReactSpinButtonPlayground, angular: SpinButtonPlayground }),
  args: {
    appearance: 'outline',
    size: 'medium',
    min: 0,
    max: 100,
    step: 1,
    placeholder: '',
    disabled: false,
    invalid: false,
  },
  argTypes: {
    appearance: { control: 'select', options: SPINBUTTON_APPEARANCES },
    size: { control: 'inline-radio', options: SPINBUTTON_SIZES },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactSpinButtonMatrix, angular: SpinButtonMatrix })({}),
});
