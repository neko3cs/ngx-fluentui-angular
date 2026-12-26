import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiLink } from '@neko3cs/ngx-fluentui-angular/link';
import {
  FuiMessageBar,
  FuiMessageBarActions,
  FuiMessageBarBody,
  type FuiMessageBarIntent,
  type FuiMessageBarLayout,
  type FuiMessageBarShape,
  FuiMessageBarTitle,
} from '@neko3cs/ngx-fluentui-angular/message-bar';
import preview from '../../.storybook/preview';

interface MessageBarArgs {
  intent: FuiMessageBarIntent;
  layout: FuiMessageBarLayout;
  shape: FuiMessageBarShape;
  title: string;
  body: string;
}

const meta = preview.type<{ args: MessageBarArgs }>().meta({
  title: 'Components/MessageBar',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/message-bar` (`FuiMessageBar`, `FuiMessageBarBody`, `FuiMessageBarTitle`, `FuiMessageBarActions`, `FuiMessageBarGroup`).',
      },
    },
  },
  args: {
    intent: 'info',
    layout: 'auto',
    shape: 'rounded',
    title: 'Descriptive title',
    body: 'Message providing information to the user with actionable insights.',
  },
  argTypes: {
    intent: { control: 'inline-radio', options: ['info', 'warning', 'error', 'success'] },
    layout: { control: 'inline-radio', options: ['auto', 'singleline', 'multiline'] },
    shape: { control: 'inline-radio', options: ['rounded', 'square'] },
    title: { control: 'text' },
    body: { control: 'text' },
  },
  render: (args) => ({
    moduleMetadata: {
      imports: [
        FuiButton,
        FuiLink,
        FuiMessageBar,
        FuiMessageBarBody,
        FuiMessageBarTitle,
        FuiMessageBarActions,
      ],
    },
    props: args,
    template: `
      <fui-message-bar [intent]="intent" [layout]="layout" [shape]="shape">
        <fui-message-bar-body>
          <fui-message-bar-title>{{ title }}</fui-message-bar-title>
          {{ body }}
          <a fuiLink href="https://fluent2.microsoft.design" target="_blank" rel="noopener noreferrer">Learn more</a>
        </fui-message-bar-body>
        <fui-message-bar-actions>
          <button fuiButton type="button" size="small">Action</button>
        </fui-message-bar-actions>
      </fui-message-bar>
    `,
  }),
});

export const Default = meta.story();

export const Intents = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: {
      imports: [FuiMessageBar, FuiMessageBarBody, FuiMessageBarTitle],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <fui-message-bar intent="info">
          <fui-message-bar-body><fui-message-bar-title>Info</fui-message-bar-title> Informational message.</fui-message-bar-body>
        </fui-message-bar>
        <fui-message-bar intent="success">
          <fui-message-bar-body><fui-message-bar-title>Success</fui-message-bar-title> Operation completed successfully.</fui-message-bar-body>
        </fui-message-bar>
        <fui-message-bar intent="warning">
          <fui-message-bar-body><fui-message-bar-title>Warning</fui-message-bar-title> Review this setting before continuing.</fui-message-bar-body>
        </fui-message-bar>
        <fui-message-bar intent="error">
          <fui-message-bar-body><fui-message-bar-title>Error</fui-message-bar-title> Something went wrong.</fui-message-bar-body>
        </fui-message-bar>
      </div>
    `,
  }),
});
