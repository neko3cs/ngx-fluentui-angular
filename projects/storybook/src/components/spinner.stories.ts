import {
  FuiSpinner,
  type FuiSpinnerAppearance,
  type FuiSpinnerLabelPosition,
  type FuiSpinnerSize,
} from '@neko3cs/ngx-fluentui-angular/spinner';
import preview from '../../.storybook/preview';

interface SpinnerArgs {
  label: string;
  size: FuiSpinnerSize;
  labelPosition: FuiSpinnerLabelPosition;
  appearance: FuiSpinnerAppearance;
}

const meta = preview.type<{ args: SpinnerArgs }>().meta({
  title: 'Components/Spinner',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/spinner` (`FuiSpinner`). Indeterminate loading indicator with optional label and delay.',
      },
    },
  },
  args: {
    label: 'Loading...',
    size: 'medium',
    labelPosition: 'after',
    appearance: 'primary',
  },
  argTypes: {
    label: { control: 'text' },
    size: {
      control: 'select',
      options: [
        'extra-tiny',
        'tiny',
        'extra-small',
        'small',
        'medium',
        'large',
        'extra-large',
        'huge',
      ],
    },
    labelPosition: { control: 'inline-radio', options: ['before', 'after', 'above', 'below'] },
    appearance: { control: 'inline-radio', options: ['primary', 'inverted'] },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiSpinner] },
    props: args,
    template: `
      <div
        [style.padding]="appearance === 'inverted' ? '16px' : '0'"
        [style.background]="appearance === 'inverted' ? 'var(--colorBrandBackground)' : 'transparent'"
        [style.border-radius]="'4px'"
      >
        <fui-spinner
          [label]="label"
          [size]="size"
          [labelPosition]="labelPosition"
          [appearance]="appearance"
        />
      </div>
    `,
  }),
});

export const Default = meta.story();

export const Sizes = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiSpinner] },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: center;">
        <fui-spinner size="tiny" label="Tiny" />
        <fui-spinner size="small" label="Small" />
        <fui-spinner size="medium" label="Medium" />
        <fui-spinner size="large" label="Large" />
        <fui-spinner size="huge" label="Huge" />
      </div>
    `,
  }),
});
