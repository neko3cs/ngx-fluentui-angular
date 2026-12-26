import {
  FuiSelect,
  type FuiSelectAppearance,
  type FuiSelectSize,
} from '@neko3cs/ngx-fluentui-angular/select';
import preview from '../../.storybook/preview';

interface SelectArgs {
  appearance: FuiSelectAppearance;
  size: FuiSelectSize;
  disabled: boolean;
}

const meta = preview.type<{ args: SelectArgs }>().meta({
  title: 'Components/Select',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/select` (`FuiSelect`). Wraps a native `<select>` and implements Signal Forms `FormValueControl<string>`.',
      },
    },
  },
  args: {
    appearance: 'outline',
    size: 'medium',
    disabled: false,
  },
  argTypes: {
    appearance: {
      control: 'select',
      options: ['outline', 'underline', 'filled-darker', 'filled-lighter'],
    },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    disabled: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiSelect] },
    props: args,
    template: `
      <div style="max-width: 260px;">
        <fui-select [appearance]="appearance" [size]="size" [disabled]="disabled" value="red" aria-label="Color">
          <option value="red">Red</option>
          <option value="green">Green</option>
          <option value="blue">Blue</option>
        </fui-select>
      </div>
    `,
  }),
});

export const Default = meta.story();

export const Appearances = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiSelect] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 260px;">
        <fui-select appearance="outline" value="red" aria-label="Outline">
          <option value="red">Outline</option>
          <option value="green">Green</option>
        </fui-select>
        <fui-select appearance="underline" value="red" aria-label="Underline">
          <option value="red">Underline</option>
          <option value="green">Green</option>
        </fui-select>
        <fui-select appearance="filled-darker" value="red" aria-label="Filled darker">
          <option value="red">Filled darker</option>
          <option value="green">Green</option>
        </fui-select>
        <fui-select appearance="filled-lighter" value="red" aria-label="Filled lighter">
          <option value="red">Filled lighter</option>
          <option value="green">Green</option>
        </fui-select>
      </div>
    `,
  }),
});
