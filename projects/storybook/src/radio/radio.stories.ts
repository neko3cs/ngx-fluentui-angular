import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { RadioMatrix } from './radio-matrix';
import { RADIO_LAYOUTS } from './radio-options';
import { RadioPlayground } from './radio-playground';
import {
  ReactRadioMatrix,
  ReactRadioPlayground,
  type ReactRadioPlaygroundProps,
} from './radio.react';

const meta = preview.type<{ args: ReactRadioPlaygroundProps }>().meta({
  title: 'Radio',
  render: renderComparison({ react: ReactRadioPlayground, angular: RadioPlayground }),
  args: {
    layout: 'vertical',
    disabled: false,
  },
  argTypes: {
    layout: { control: 'inline-radio', options: RADIO_LAYOUTS },
    disabled: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactRadioMatrix, angular: RadioMatrix })({}),
});
