import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { SwitchMatrix } from './switch-matrix';
import { SWITCH_LABEL_POSITIONS } from './switch-options';
import { SwitchPlayground } from './switch-playground';
import {
  ReactSwitchMatrix,
  ReactSwitchPlayground,
  type ReactSwitchPlaygroundProps,
} from './switch.react';

const meta = preview.type<{ args: ReactSwitchPlaygroundProps }>().meta({
  title: 'Switch',
  render: renderComparison({ react: ReactSwitchPlayground, angular: SwitchPlayground }),
  args: {
    label: 'Switch',
    labelPosition: 'after',
    disabled: false,
  },
  argTypes: {
    label: { control: 'text' },
    labelPosition: { control: 'inline-radio', options: SWITCH_LABEL_POSITIONS },
    disabled: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactSwitchMatrix, angular: SwitchMatrix })({}),
});
