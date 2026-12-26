import {
  FuiLabel,
  type FuiLabelSize,
  type FuiLabelWeight,
} from '@neko3cs/ngx-fluentui-angular/label';
import preview from '../../.storybook/preview';

interface LabelArgs {
  text: string;
  size: FuiLabelSize;
  weight: FuiLabelWeight;
  required: boolean;
  disabled: boolean;
}

const meta = preview.type<{ args: LabelArgs }>().meta({
  title: 'Components/Label',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Entry point: `@neko3cs/ngx-fluentui-angular/label` (`label[fuiLabel]`).',
      },
    },
  },
  args: {
    text: 'Email address',
    size: 'medium',
    weight: 'regular',
    required: false,
    disabled: false,
  },
  argTypes: {
    text: { control: 'text' },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    weight: { control: 'inline-radio', options: ['regular', 'semibold'] },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiLabel] },
    props: args,
    template: `
      <label fuiLabel [size]="size" [weight]="weight" [required]="required" [disabled]="disabled">
        {{ text }}
      </label>
    `,
  }),
});

export const Default = meta.story();

export const SizesAndStates = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiLabel] },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: baseline;">
        <label fuiLabel size="small">Small</label>
        <label fuiLabel size="medium">Medium</label>
        <label fuiLabel size="large">Large</label>
        <label fuiLabel weight="semibold">Semibold</label>
        <label fuiLabel required>Required</label>
        <label fuiLabel disabled required>Disabled</label>
      </div>
    `,
  }),
});
