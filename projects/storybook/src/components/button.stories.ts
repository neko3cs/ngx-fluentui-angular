import {
  FuiButton,
  type FuiButtonAppearance,
  type FuiButtonShape,
  type FuiButtonSize,
  FuiCompoundButton,
  FuiMenuButton,
  FuiSplitButton,
  FuiToggleButton,
} from '@neko3cs/ngx-fluentui-angular/button';
import preview from '../../.storybook/preview';

interface ButtonArgs {
  label: string;
  appearance: FuiButtonAppearance;
  size: FuiButtonSize;
  shape: FuiButtonShape;
  disabled: boolean;
  disabledFocusable: boolean;
}

const meta = preview.type<{ args: ButtonArgs }>().meta({
  title: 'Components/Button',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/button` (`FuiButton`, `FuiCompoundButton`, `FuiToggleButton`, `FuiMenuButton`, `FuiSplitButton`).',
      },
    },
  },
  args: {
    label: 'Button',
    appearance: 'secondary',
    size: 'medium',
    shape: 'rounded',
    disabled: false,
    disabledFocusable: false,
  },
  argTypes: {
    label: { control: 'text' },
    appearance: {
      control: 'select',
      options: ['secondary', 'primary', 'outline', 'subtle', 'transparent'],
    },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    shape: { control: 'inline-radio', options: ['rounded', 'circular', 'square'] },
    disabled: { control: 'boolean' },
    disabledFocusable: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiButton] },
    props: args,
    template: `
      <button
        fuiButton
        type="button"
        [appearance]="appearance"
        [size]="size"
        [shape]="shape"
        [disabled]="disabled"
        [disabledFocusable]="disabledFocusable"
      >
        {{ label }}
      </button>
    `,
  }),
});

export const Default = meta.story();

export const Appearances = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiButton] },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
        <button fuiButton type="button" appearance="secondary">Secondary</button>
        <button fuiButton type="button" appearance="primary">Primary</button>
        <button fuiButton type="button" appearance="outline">Outline</button>
        <button fuiButton type="button" appearance="subtle">Subtle</button>
        <button fuiButton type="button" appearance="transparent">Transparent</button>
      </div>
    `,
  }),
});

export const SizesAndShapes = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiButton] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
          <button fuiButton type="button" size="small">Small</button>
          <button fuiButton type="button" size="medium">Medium</button>
          <button fuiButton type="button" size="large">Large</button>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
          <button fuiButton type="button" shape="rounded">Rounded</button>
          <button fuiButton type="button" shape="circular">Circular</button>
          <button fuiButton type="button" shape="square">Square</button>
        </div>
      </div>
    `,
  }),
});

export const ButtonVariants = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: {
      imports: [FuiButton, FuiCompoundButton, FuiToggleButton, FuiMenuButton, FuiSplitButton],
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center;">
        <button fuiCompoundButton type="button" appearance="primary" secondaryContent="Secondary content">
          Compound button
        </button>
        <button fuiToggleButton type="button">Toggle button</button>
        <button fuiMenuButton type="button">Menu button</button>
        <fui-split-button>
          <button fuiButton type="button" appearance="primary">Primary action</button>
          <button fuiMenuButton type="button" appearance="primary" aria-label="More actions"></button>
        </fui-split-button>
      </div>
    `,
  }),
});
