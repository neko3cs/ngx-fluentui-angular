import {
  FuiDivider,
  type FuiDividerAlignContent,
  type FuiDividerAppearance,
} from '@neko3cs/ngx-fluentui-angular/divider';
import preview from '../../.storybook/preview';

interface DividerArgs {
  label: string;
  appearance: FuiDividerAppearance;
  alignContent: FuiDividerAlignContent;
  inset: boolean;
  vertical: boolean;
}

const meta = preview.type<{ args: DividerArgs }>().meta({
  title: 'Components/Divider',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/divider` (`FuiDivider`). Horizontal or vertical separator with optional centered or aligned content.',
      },
    },
  },
  args: {
    label: 'Section',
    appearance: 'default',
    alignContent: 'center',
    inset: false,
    vertical: false,
  },
  argTypes: {
    label: { control: 'text' },
    appearance: { control: 'inline-radio', options: ['default', 'subtle', 'brand', 'strong'] },
    alignContent: { control: 'inline-radio', options: ['start', 'center', 'end'] },
    inset: { control: 'boolean' },
    vertical: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiDivider] },
    props: args,
    template: `
      <div [style.height]="vertical ? '100px' : 'auto'">
        <fui-divider
          [appearance]="appearance"
          [alignContent]="alignContent"
          [inset]="inset"
          [vertical]="vertical"
        >
          {{ label }}
        </fui-divider>
      </div>
    `,
  }),
});

export const Default = meta.story();

export const Appearances = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiDivider] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <fui-divider appearance="default">Default</fui-divider>
        <fui-divider appearance="subtle">Subtle</fui-divider>
        <fui-divider appearance="brand">Brand</fui-divider>
        <fui-divider appearance="strong">Strong</fui-divider>
      </div>
    `,
  }),
});
