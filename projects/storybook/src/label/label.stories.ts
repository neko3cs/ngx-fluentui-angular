import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { LabelMatrix } from './label-matrix';
import { LABEL_SIZES, LABEL_WEIGHTS } from './label-options';
import { LabelPlayground } from './label-playground';
import {
  ReactLabelMatrix,
  ReactLabelPlayground,
  type ReactLabelPlaygroundProps,
} from './label.react';

const meta = preview.type<{ args: ReactLabelPlaygroundProps }>().meta({
  title: 'Label',
  render: renderComparison({ react: ReactLabelPlayground, angular: LabelPlayground }),
  args: {
    text: 'Label text',
    size: 'medium',
    weight: 'regular',
    required: false,
    disabled: false,
  },
  argTypes: {
    text: { control: 'text' },
    size: { control: 'inline-radio', options: LABEL_SIZES },
    weight: { control: 'inline-radio', options: LABEL_WEIGHTS },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactLabelMatrix, angular: LabelMatrix })({}),
});
