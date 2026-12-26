import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { MODAL_TYPES } from './dialog-options';
import { DialogPlayground } from './dialog-playground';
import { ReactDialogPlayground, type ReactDialogPlaygroundProps } from './dialog.react';

const meta = preview.type<{ args: ReactDialogPlaygroundProps }>().meta({
  title: 'Comparison/Dialog',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactDialogPlayground, angular: DialogPlayground }),
  args: { modalType: 'modal', unmountOnClose: true, cancelEscape: false, paragraphs: 3 },
  argTypes: {
    modalType: { control: 'select', options: MODAL_TYPES },
    unmountOnClose: { control: 'boolean' },
    cancelEscape: { control: 'boolean', description: 'Cancels closing with Escape' },
    paragraphs: { control: 'number' },
  },
});

export const Playground = meta.story();
