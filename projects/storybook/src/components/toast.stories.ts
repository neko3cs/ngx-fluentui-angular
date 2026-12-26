import type { FuiToastIntent, FuiToastPosition } from '@neko3cs/ngx-fluentui-angular/toast';
import preview from '../../.storybook/preview';
import { ToastDemo } from './toast-demo';

interface ToastArgs {
  intent: FuiToastIntent;
  position: FuiToastPosition;
  message: string;
  inline: boolean;
}

const meta = preview.type<{ args: ToastArgs }>().meta({
  title: 'Components/Toast',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/toast` (`FuiToaster`, `FuiToast`, `FuiToastService`). Dispatches temporary notifications.',
      },
    },
  },
  args: {
    intent: 'info',
    position: 'bottom-end',
    message: 'File saved successfully.',
    inline: true,
  },
  argTypes: {
    intent: { control: 'inline-radio', options: ['info', 'success', 'warning', 'error'] },
    position: {
      control: 'select',
      options: ['top-start', 'top', 'top-end', 'bottom-start', 'bottom', 'bottom-end'],
    },
    message: { control: 'text' },
    inline: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [ToastDemo] },
    props: args,
    template: `
      <sb-toast-demo
        [intent]="intent"
        [position]="position"
        [message]="message"
        [inline]="inline"
      />
    `,
  }),
});

export const Default = meta.story();
