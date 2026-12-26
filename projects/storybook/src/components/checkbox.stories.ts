import {
  FuiCheckbox,
  type FuiCheckboxLabelPosition,
  type FuiCheckboxShape,
  type FuiCheckboxSize,
} from '@neko3cs/ngx-fluentui-angular/checkbox';
import preview from '../../.storybook/preview';

interface CheckboxArgs {
  label: string;
  checked: boolean;
  indeterminate: boolean;
  size: FuiCheckboxSize;
  shape: FuiCheckboxShape;
  labelPosition: FuiCheckboxLabelPosition;
  disabled: boolean;
}

const meta = preview.type<{ args: CheckboxArgs }>().meta({
  title: 'Components/Checkbox',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/checkbox` (`FuiCheckbox`). Implements Signal Forms `FormCheckboxControl`.',
      },
    },
  },
  args: {
    label: 'Checkbox',
    checked: false,
    indeterminate: false,
    size: 'medium',
    shape: 'square',
    labelPosition: 'after',
    disabled: false,
  },
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    size: { control: 'inline-radio', options: ['medium', 'large'] },
    shape: { control: 'inline-radio', options: ['square', 'circular'] },
    labelPosition: { control: 'inline-radio', options: ['before', 'after'] },
    disabled: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiCheckbox] },
    props: args,
    template: `
      <fui-checkbox
        [label]="label"
        [checked]="checked"
        [indeterminate]="indeterminate"
        [size]="size"
        [shape]="shape"
        [labelPosition]="labelPosition"
        [disabled]="disabled"
      />
    `,
  }),
});

export const Default = meta.story();

export const StatesAndShapes = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiCheckbox] },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center;">
        <fui-checkbox label="Unchecked" />
        <fui-checkbox label="Checked" [checked]="true" />
        <fui-checkbox label="Indeterminate" [indeterminate]="true" />
        <fui-checkbox label="Large" size="large" [checked]="true" />
        <fui-checkbox label="Circular" shape="circular" [checked]="true" />
        <fui-checkbox label="Disabled" disabled [checked]="true" />
      </div>
    `,
  }),
});
