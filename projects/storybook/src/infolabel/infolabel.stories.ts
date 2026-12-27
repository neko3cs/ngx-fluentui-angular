import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { InfoLabelMatrix } from './infolabel-matrix';
import { INFOLABEL_SIZES, INFOLABEL_WEIGHTS } from './infolabel-options';
import { InfoLabelPlayground } from './infolabel-playground';
import {
  ReactInfoLabelMatrix,
  ReactInfoLabelPlayground,
  type ReactInfoLabelPlaygroundProps,
} from './infolabel.react';

const meta = preview.type<{ args: ReactInfoLabelPlaygroundProps }>().meta({
  title: 'InfoLabel',
  render: renderComparison({ react: ReactInfoLabelPlayground, angular: InfoLabelPlayground }),
  args: {
    label: 'Example label',
    info: 'This is example information for an InfoLabel.',
    size: 'medium',
    weight: 'regular',
    required: false,
    disabled: false,
  },
  argTypes: {
    label: { control: 'text' },
    info: { control: 'text' },
    size: { control: 'inline-radio', options: INFOLABEL_SIZES },
    weight: { control: 'inline-radio', options: INFOLABEL_WEIGHTS },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactInfoLabelMatrix, angular: InfoLabelMatrix })({}),
});
