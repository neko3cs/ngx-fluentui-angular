import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { InputMatrix } from './input-matrix';
import { INPUT_APPEARANCES, INPUT_SIZES, INPUT_TYPES } from './input-options';
import { InputPlayground } from './input-playground';
import {
  ReactInputMatrix,
  ReactInputPlayground,
  type ReactInputPlaygroundProps,
} from './input.react';

const meta = preview.type<{ args: ReactInputPlaygroundProps }>().meta({
  title: 'Comparison/Input',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactInputPlayground, angular: InputPlayground }),
  args: {
    placeholder: 'Placeholder',
    appearance: 'outline',
    size: 'medium',
    type: 'text',
    contentBefore: '',
    contentAfter: '',
    disabled: false,
    readonly: false,
    invalid: false,
  },
  argTypes: {
    placeholder: { control: 'text' },
    appearance: { control: 'select', options: INPUT_APPEARANCES },
    size: { control: 'inline-radio', options: INPUT_SIZES },
    type: { control: 'select', options: INPUT_TYPES },
    contentBefore: { control: 'text' },
    contentAfter: { control: 'text' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactInputMatrix, angular: InputMatrix })({}),
});
