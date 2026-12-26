import {
  FuiInput,
  type FuiInputAppearance,
  FuiInputContentAfter,
  FuiInputContentBefore,
  type FuiInputSize,
} from '@neko3cs/ngx-fluentui-angular/input';
import preview from '../../.storybook/preview';

interface InputArgs {
  appearance: FuiInputAppearance;
  size: FuiInputSize;
  placeholder: string;
  disabled: boolean;
  readonly: boolean;
}

const meta = preview.type<{ args: InputArgs }>().meta({
  title: 'Components/Input',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/input` (`FuiInput`). Implements Signal Forms `FormValueControl<string>`.',
      },
    },
  },
  args: {
    appearance: 'outline',
    size: 'medium',
    placeholder: 'Type here...',
    disabled: false,
    readonly: false,
  },
  argTypes: {
    appearance: {
      control: 'select',
      options: ['outline', 'underline', 'filled-darker', 'filled-lighter'],
    },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiInput] },
    props: args,
    template: `
      <div style="max-width: 320px;">
        <fui-input
          [appearance]="appearance"
          [size]="size"
          [placeholder]="placeholder"
          [disabled]="disabled"
          [readonly]="readonly"
          aria-label="Sample input"
        />
      </div>
    `,
  }),
});

export const Default = meta.story();

export const AppearancesAndContent = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiInput, FuiInputContentBefore, FuiInputContentAfter] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 320px;">
        <fui-input appearance="outline" placeholder="Outline" aria-label="Outline" />
        <fui-input appearance="underline" placeholder="Underline" aria-label="Underline" />
        <fui-input appearance="filled-darker" placeholder="Filled darker" aria-label="Filled darker" />
        <fui-input appearance="filled-lighter" placeholder="Filled lighter" aria-label="Filled lighter" />
        <fui-input placeholder="Amount" aria-label="Amount">
          <span fuiInputContentBefore>$</span>
          <span fuiInputContentAfter>.00</span>
        </fui-input>
      </div>
    `,
  }),
});
