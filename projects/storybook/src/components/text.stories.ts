import {
  FuiText,
  type FuiTextFont,
  type FuiTextPreset,
  type FuiTextWeight,
} from '@neko3cs/ngx-fluentui-angular/text';
import preview from '../../.storybook/preview';

interface TextArgs {
  text: string;
  preset: FuiTextPreset;
  font: FuiTextFont;
  weight: FuiTextWeight;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
}

const meta = preview.type<{ args: TextArgs }>().meta({
  title: 'Components/Text',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/text` (`[fuiText]`). Applies Fluent 2 typography presets and styles to semantic HTML elements.',
      },
    },
  },
  args: {
    text: 'Fluent 2 typography for Angular',
    preset: 'body1',
    font: 'base',
    weight: 'regular',
    italic: false,
    underline: false,
    strikethrough: false,
  },
  argTypes: {
    text: { control: 'text' },
    preset: {
      control: 'select',
      options: [
        'caption2',
        'caption1',
        'body1',
        'body1Strong',
        'body2',
        'subtitle2',
        'subtitle1',
        'title3',
        'title2',
        'title1',
        'largeTitle',
        'display',
      ],
    },
    font: { control: 'inline-radio', options: ['base', 'numeric', 'monospace'] },
    weight: { control: 'inline-radio', options: ['regular', 'medium', 'semibold', 'bold'] },
    italic: { control: 'boolean' },
    underline: { control: 'boolean' },
    strikethrough: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiText] },
    props: args,
    template: `
      <span
        fuiText
        [preset]="preset"
        [font]="font"
        [weight]="weight"
        [italic]="italic"
        [underline]="underline"
        [strikethrough]="strikethrough"
      >
        {{ text }}
      </span>
    `,
  }),
});

export const Default = meta.story();

export const Presets = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiText] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <span fuiText preset="caption2" block>Caption 2</span>
        <span fuiText preset="caption1" block>Caption 1</span>
        <span fuiText preset="body1" block>Body 1</span>
        <span fuiText preset="body1Strong" block>Body 1 Strong</span>
        <span fuiText preset="body2" block>Body 2</span>
        <span fuiText preset="subtitle2" block>Subtitle 2</span>
        <span fuiText preset="subtitle1" block>Subtitle 1</span>
        <span fuiText preset="title3" block>Title 3</span>
        <span fuiText preset="title2" block>Title 2</span>
        <span fuiText preset="title1" block>Title 1</span>
        <span fuiText preset="largeTitle" block>Large Title</span>
        <span fuiText preset="display" block>Display</span>
      </div>
    `,
  }),
});
