import {
  FuiRadio,
  FuiRadioGroup,
  type FuiRadioGroupLayout,
} from '@neko3cs/ngx-fluentui-angular/radio';
import preview from '../../.storybook/preview';

interface RadioGroupArgs {
  layout: FuiRadioGroupLayout;
  disabled: boolean;
}

const meta = preview.type<{ args: RadioGroupArgs }>().meta({
  title: 'Components/RadioGroup',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/radio` (`FuiRadioGroup`, `FuiRadio`). Implements Signal Forms `FormValueControl<string>`.',
      },
    },
  },
  args: {
    layout: 'vertical',
    disabled: false,
  },
  argTypes: {
    layout: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal', 'horizontal-stacked'],
    },
    disabled: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiRadioGroup, FuiRadio] },
    props: args,
    template: `
      <fui-radio-group [layout]="layout" [disabled]="disabled" value="apple" aria-label="Favorite fruit">
        <fui-radio value="apple" label="Apple" />
        <fui-radio value="banana" label="Banana" />
        <fui-radio value="cherry" label="Cherry (disabled)" disabled />
        <fui-radio value="date" label="Date" />
      </fui-radio-group>
    `,
  }),
});

export const Default = meta.story();

export const Layouts = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiRadioGroup, FuiRadio] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 20px;">
        <fui-radio-group layout="horizontal" value="apple" aria-label="Horizontal">
          <fui-radio value="apple" label="Apple" />
          <fui-radio value="banana" label="Banana" />
          <fui-radio value="date" label="Date" />
        </fui-radio-group>
        <fui-radio-group layout="horizontal-stacked" value="apple" aria-label="Horizontal stacked">
          <fui-radio value="apple" label="Apple" />
          <fui-radio value="banana" label="Banana" />
          <fui-radio value="date" label="Date" />
        </fui-radio-group>
      </div>
    `,
  }),
});
