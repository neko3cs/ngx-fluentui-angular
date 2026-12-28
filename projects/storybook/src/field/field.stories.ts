import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { FieldMatrix } from './field-matrix';
import { FIELD_ORIENTATIONS, FIELD_SIZES, FIELD_VALIDATION_STATES } from './field-options';
import { FieldPlayground } from './field-playground';
import {
  ReactFieldMatrix,
  ReactFieldPlayground,
  type ReactFieldPlaygroundProps,
} from './field.react';

const meta = preview.type<{ args: ReactFieldPlaygroundProps }>().meta({
  title: 'Field',
  render: renderComparison({ react: ReactFieldPlayground, angular: FieldPlayground }),
  args: {
    label: 'Example field',
    hint: 'Hint text for this field.',
    size: 'medium',
    orientation: 'vertical',
    required: false,
    validationState: 'none',
    validationMessage: '',
  },
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    size: { control: 'inline-radio', options: FIELD_SIZES },
    orientation: { control: 'inline-radio', options: FIELD_ORIENTATIONS },
    required: { control: 'boolean' },
    validationState: { control: 'inline-radio', options: FIELD_VALIDATION_STATES },
    validationMessage: { control: 'text' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactFieldMatrix, angular: FieldMatrix })({}),
});
