import {
  FuiSpinButton,
  type FuiSpinButtonAppearance,
  type FuiSpinButtonSize,
} from '@neko3cs/ngx-fluentui-angular/spinbutton';
import preview from '../../.storybook/preview';

interface SpinButtonArgs {
  value: number;
  min: number;
  max: number;
  step: number;
  appearance: FuiSpinButtonAppearance;
  size: FuiSpinButtonSize;
  disabled: boolean;
}

const meta = preview.type<{ args: SpinButtonArgs }>().meta({
  title: 'Components/SpinButton',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/spinbutton` (`FuiSpinButton`). Implements Signal Forms `FormValueControl<number | null>`.',
      },
    },
  },
  args: {
    value: 10,
    min: 0,
    max: 100,
    step: 1,
    appearance: 'outline',
    size: 'medium',
    disabled: false,
  },
  argTypes: {
    value: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    max: { control: { type: 'number' } },
    step: { control: { type: 'number' } },
    appearance: {
      control: 'select',
      options: ['outline', 'underline', 'filled-darker', 'filled-lighter'],
    },
    size: { control: 'inline-radio', options: ['small', 'medium'] },
    disabled: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiSpinButton] },
    props: args,
    template: `
      <div style="max-width: 240px;">
        <fui-spin-button
          [value]="value"
          [min]="min"
          [max]="max"
          [step]="step"
          [appearance]="appearance"
          [size]="size"
          [disabled]="disabled"
          aria-label="Quantity"
        />
      </div>
    `,
  }),
});

export const Default = meta.story();

export const Appearances = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiSpinButton] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 240px;">
        <fui-spin-button appearance="outline" [value]="10" aria-label="Outline" />
        <fui-spin-button appearance="underline" [value]="10" aria-label="Underline" />
        <fui-spin-button appearance="filled-darker" [value]="10" aria-label="Filled darker" />
        <fui-spin-button appearance="filled-lighter" [value]="10" aria-label="Filled lighter" />
      </div>
    `,
  }),
});
