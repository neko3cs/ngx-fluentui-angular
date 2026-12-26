import { FuiSlider, type FuiSliderSize } from '@neko3cs/ngx-fluentui-angular/slider';
import preview from '../../.storybook/preview';

interface SliderArgs {
  value: number;
  min: number;
  max: number;
  step: number;
  size: FuiSliderSize;
  vertical: boolean;
  disabled: boolean;
}

const meta = preview.type<{ args: SliderArgs }>().meta({
  title: 'Components/Slider',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/slider` (`FuiSlider`). Implements Signal Forms `FormValueControl<number>`.',
      },
    },
  },
  args: {
    value: 50,
    min: 0,
    max: 100,
    step: 1,
    size: 'medium',
    vertical: false,
    disabled: false,
  },
  argTypes: {
    value: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    max: { control: { type: 'number' } },
    step: { control: { type: 'number' } },
    size: { control: 'inline-radio', options: ['small', 'medium'] },
    vertical: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiSlider] },
    props: args,
    template: `
      <fui-slider
        [value]="value"
        [min]="min"
        [max]="max"
        [step]="step"
        [size]="size"
        [vertical]="vertical"
        [disabled]="disabled"
        aria-label="Volume"
      />
    `,
  }),
});

export const Default = meta.story();

export const Variants = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiSlider] },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: center;">
        <fui-slider size="small" [value]="30" aria-label="Small" />
        <fui-slider size="medium" [value]="60" [step]="20" aria-label="Stepped" />
        <fui-slider vertical [value]="50" aria-label="Vertical" />
        <fui-slider disabled [value]="40" aria-label="Disabled" />
      </div>
    `,
  }),
});
