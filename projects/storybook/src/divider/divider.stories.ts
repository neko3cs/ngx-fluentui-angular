import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { DividerMatrix } from './divider-matrix';
import { DIVIDER_ALIGN_CONTENTS, DIVIDER_APPEARANCES } from './divider-options';
import { DividerPlayground } from './divider-playground';
import {
  ReactDividerMatrix,
  ReactDividerPlayground,
  type ReactDividerPlaygroundProps,
} from './divider.react';

const meta = preview.type<{ args: ReactDividerPlaygroundProps }>().meta({
  title: 'Divider',
  render: renderComparison({ react: ReactDividerPlayground, angular: DividerPlayground }),
  args: {
    label: 'Section',
    appearance: 'default',
    alignContent: 'center',
    inset: false,
    vertical: false,
  },
  argTypes: {
    label: { control: 'text' },
    appearance: { control: 'inline-radio', options: DIVIDER_APPEARANCES },
    alignContent: { control: 'inline-radio', options: DIVIDER_ALIGN_CONTENTS },
    inset: { control: 'boolean' },
    vertical: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactDividerMatrix, angular: DividerMatrix })({}),
});
