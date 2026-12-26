import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { TOAST_POSITIONS } from './toast-options';
import { ToastPlayground } from './toast-playground';
import { ReactToastPlayground, type ReactToastPlaygroundProps } from './toast.react';

const meta = preview.type<{ args: ReactToastPlaygroundProps }>().meta({
  title: 'Comparison/Toast',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactToastPlayground, angular: ToastPlayground }),
  args: { inline: true, position: 'bottom-end', timeout: 3000 },
  argTypes: {
    inline: { control: 'boolean' },
    position: { control: 'select', options: TOAST_POSITIONS },
    timeout: { control: 'number' },
  },
});

export const Playground = meta.story();
