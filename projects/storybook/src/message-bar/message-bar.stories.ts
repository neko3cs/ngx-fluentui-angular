import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { MessageBarMatrix } from './message-bar-matrix';
import {
  MESSAGE_BAR_INTENTS,
  MESSAGE_BAR_LAYOUTS,
  MESSAGE_BAR_SHAPES,
} from './message-bar-options';
import { MessageBarPlayground } from './message-bar-playground';
import {
  ReactMessageBarMatrix,
  ReactMessageBarPlayground,
  type ReactMessageBarPlaygroundProps,
} from './message-bar.react';

const meta = preview.type<{ args: ReactMessageBarPlaygroundProps }>().meta({
  title: 'MessageBar',
  render: renderComparison({ react: ReactMessageBarPlayground, angular: MessageBarPlayground }),
  args: {
    intent: 'info',
    layout: 'auto',
    shape: 'rounded',
    title: 'Descriptive title',
    body: 'Message providing information to the user with actionable insights.',
    showActions: true,
  },
  argTypes: {
    intent: { control: 'inline-radio', options: MESSAGE_BAR_INTENTS },
    layout: { control: 'inline-radio', options: MESSAGE_BAR_LAYOUTS },
    shape: { control: 'inline-radio', options: MESSAGE_BAR_SHAPES },
    title: { control: 'text' },
    body: { control: 'text' },
    showActions: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactMessageBarMatrix, angular: MessageBarMatrix })({}),
});
