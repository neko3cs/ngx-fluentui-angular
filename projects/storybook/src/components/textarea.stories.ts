import {
  FuiTextarea,
  type FuiTextareaAppearance,
  type FuiTextareaResize,
  type FuiTextareaSize,
} from '@neko3cs/ngx-fluentui-angular/textarea';
import preview from '../../.storybook/preview';

interface TextareaArgs {
  appearance: FuiTextareaAppearance;
  size: FuiTextareaSize;
  resize: FuiTextareaResize;
  placeholder: string;
  disabled: boolean;
  readonly: boolean;
}

const meta = preview.type<{ args: TextareaArgs }>().meta({
  title: 'Components/Textarea',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/textarea` (`FuiTextarea`). Implements Signal Forms `FormValueControl<string>`.',
      },
    },
  },
  args: {
    appearance: 'outline',
    size: 'medium',
    resize: 'vertical',
    placeholder: 'Enter notes...',
    disabled: false,
    readonly: false,
  },
  argTypes: {
    appearance: {
      control: 'select',
      options: ['outline', 'filled-darker', 'filled-lighter'],
    },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    resize: { control: 'inline-radio', options: ['none', 'horizontal', 'vertical', 'both'] },
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiTextarea] },
    props: args,
    template: `
      <div style="max-width: 360px;">
        <fui-textarea
          [appearance]="appearance"
          [size]="size"
          [resize]="resize"
          [placeholder]="placeholder"
          [disabled]="disabled"
          [readonly]="readonly"
          aria-label="Sample textarea"
        />
      </div>
    `,
  }),
});

export const Default = meta.story();

export const Appearances = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiTextarea] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 360px;">
        <fui-textarea appearance="outline" placeholder="Outline" aria-label="Outline" />
        <fui-textarea appearance="filled-darker" placeholder="Filled darker" aria-label="Filled darker" />
        <fui-textarea appearance="filled-lighter" placeholder="Filled lighter" aria-label="Filled lighter" />
      </div>
    `,
  }),
});
