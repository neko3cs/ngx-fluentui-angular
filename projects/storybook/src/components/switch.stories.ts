import {
  FuiSwitch,
  type FuiSwitchLabelPosition,
  type FuiSwitchSize,
} from '@neko3cs/ngx-fluentui-angular/switch';
import preview from '../../.storybook/preview';

interface SwitchArgs {
  label: string;
  checked: boolean;
  size: FuiSwitchSize;
  labelPosition: FuiSwitchLabelPosition;
  disabled: boolean;
}

const meta = preview.type<{ args: SwitchArgs }>().meta({
  title: 'Components/Switch',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/switch` (`FuiSwitch`). Implements Signal Forms `FormCheckboxControl`.',
      },
    },
  },
  args: {
    label: 'Enable notifications',
    checked: false,
    size: 'medium',
    labelPosition: 'after',
    disabled: false,
  },
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    size: { control: 'inline-radio', options: ['small', 'medium'] },
    labelPosition: { control: 'inline-radio', options: ['before', 'after', 'above'] },
    disabled: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiSwitch] },
    props: args,
    template: `
      <fui-switch
        [label]="label"
        [checked]="checked"
        [size]="size"
        [labelPosition]="labelPosition"
        [disabled]="disabled"
      />
    `,
  }),
});

export const Default = meta.story();

export const Variants = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiSwitch] },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: center;">
        <fui-switch label="After" labelPosition="after" [checked]="true" />
        <fui-switch label="Before" labelPosition="before" [checked]="true" />
        <fui-switch label="Above" labelPosition="above" [checked]="true" />
        <fui-switch label="Small" size="small" [checked]="true" />
        <fui-switch label="Disabled" disabled [checked]="true" />
      </div>
    `,
  }),
});
