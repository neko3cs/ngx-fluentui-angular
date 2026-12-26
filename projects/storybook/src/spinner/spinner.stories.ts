import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { SpinnerMatrix } from './spinner-matrix';
import { SPINNER_APPEARANCES, SPINNER_LABEL_POSITIONS, SPINNER_SIZES } from './spinner-options';
import { SpinnerPlayground } from './spinner-playground';
import {
  ReactSpinnerMatrix,
  ReactSpinnerPlayground,
  type ReactSpinnerPlaygroundProps,
} from './spinner.react';

const meta = preview.type<{ args: ReactSpinnerPlaygroundProps }>().meta({
  title: 'Comparison/Spinner',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactSpinnerPlayground, angular: SpinnerPlayground }),
  args: {
    appearance: 'primary',
    size: 'medium',
    label: 'Loading',
    labelPosition: 'after',
    delay: 0,
  },
  argTypes: {
    appearance: { control: 'inline-radio', options: SPINNER_APPEARANCES },
    size: { control: 'select', options: SPINNER_SIZES },
    label: { control: 'text' },
    labelPosition: { control: 'inline-radio', options: SPINNER_LABEL_POSITIONS },
    delay: { control: 'number' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactSpinnerMatrix, angular: SpinnerMatrix })({}),
});
