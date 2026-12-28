import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { SelectMatrix } from './select-matrix';
import { SELECT_APPEARANCES, SELECT_SIZES } from './select-options';
import { SelectPlayground } from './select-playground';
import {
  ReactSelectMatrix,
  ReactSelectPlayground,
  type ReactSelectPlaygroundProps,
} from './select.react';

const meta = preview.type<{ args: ReactSelectPlaygroundProps }>().meta({
  title: 'Select',
  render: renderComparison({ react: ReactSelectPlayground, angular: SelectPlayground }),
  args: {
    appearance: 'outline',
    size: 'medium',
    disabled: false,
    invalid: false,
  },
  argTypes: {
    appearance: { control: 'select', options: SELECT_APPEARANCES },
    size: { control: 'inline-radio', options: SELECT_SIZES },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactSelectMatrix, angular: SelectMatrix })({}),
});
