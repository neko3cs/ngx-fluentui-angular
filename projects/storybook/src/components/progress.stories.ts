import {
  FuiProgressBar,
  type FuiProgressBarColor,
  type FuiProgressBarShape,
  type FuiProgressBarThickness,
} from '@neko3cs/ngx-fluentui-angular/progress';
import preview from '../../.storybook/preview';

interface ProgressBarArgs {
  value: number;
  max: number;
  color: FuiProgressBarColor;
  thickness: FuiProgressBarThickness;
  shape: FuiProgressBarShape;
}

const meta = preview.type<{ args: ProgressBarArgs }>().meta({
  title: 'Components/ProgressBar',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/progress` (`FuiProgressBar`). Supports determinate and indeterminate progress states.',
      },
    },
  },
  args: {
    value: 0.6,
    max: 1,
    color: 'brand',
    thickness: 'large',
    shape: 'rounded',
  },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    max: { control: { type: 'number' } },
    color: { control: 'inline-radio', options: ['brand', 'success', 'warning', 'error'] },
    thickness: { control: 'inline-radio', options: ['medium', 'large'] },
    shape: { control: 'inline-radio', options: ['rounded', 'square'] },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiProgressBar] },
    props: args,
    template: `
      <div style="max-width: 360px;">
        <fui-progress-bar
          [value]="value"
          [max]="max"
          [color]="color"
          [thickness]="thickness"
          [shape]="shape"
          aria-label="Progress"
        />
      </div>
    `,
  }),
});

export const Default = meta.story();

export const ColorsAndIndeterminate = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiProgressBar] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 360px;">
        <fui-progress-bar color="brand" thickness="large" [value]="0.6" aria-label="Brand" />
        <fui-progress-bar color="success" thickness="large" [value]="0.8" aria-label="Success" />
        <fui-progress-bar color="warning" thickness="large" [value]="0.5" aria-label="Warning" />
        <fui-progress-bar color="error" thickness="large" [value]="0.3" aria-label="Error" />
        <fui-progress-bar thickness="large" aria-label="Indeterminate" />
      </div>
    `,
  }),
});
