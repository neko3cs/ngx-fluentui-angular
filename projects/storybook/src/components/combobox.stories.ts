import { FuiCombobox } from '@neko3cs/ngx-fluentui-angular/combobox';
import {
  type FuiDropdownAppearance,
  type FuiDropdownSize,
  FuiOption,
} from '@neko3cs/ngx-fluentui-angular/dropdown';
import preview from '../../.storybook/preview';

interface ComboboxArgs {
  appearance: FuiDropdownAppearance;
  size: FuiDropdownSize;
  placeholder: string;
  filter: boolean;
  freeform: boolean;
  clearable: boolean;
  disabled: boolean;
}

const meta = preview.type<{ args: ComboboxArgs }>().meta({
  title: 'Components/Combobox',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/combobox` (`FuiCombobox`) with `FuiOption` from `/dropdown`. Supports filtering, freeform input, `multiselect`, and Signal Forms.',
      },
    },
  },
  args: {
    appearance: 'outline',
    size: 'medium',
    placeholder: 'Search or pick a fruit',
    filter: true,
    freeform: false,
    clearable: true,
    disabled: false,
  },
  argTypes: {
    appearance: {
      control: 'select',
      options: ['outline', 'underline', 'filled-darker', 'filled-lighter'],
    },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    placeholder: { control: 'text' },
    filter: { control: 'boolean' },
    freeform: { control: 'boolean' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiCombobox, FuiOption] },
    props: args,
    template: `
      <fui-combobox
        [appearance]="appearance"
        [size]="size"
        [placeholder]="placeholder"
        [filter]="filter"
        [freeform]="freeform"
        [clearable]="clearable"
        [disabled]="disabled"
        aria-label="Fruit"
      >
        <fui-option value="Apple">Apple</fui-option>
        <fui-option value="Apricot">Apricot</fui-option>
        <fui-option value="Banana">Banana</fui-option>
        <fui-option value="Cherry">Cherry</fui-option>
        <fui-option value="Mango">Mango</fui-option>
      </fui-combobox>
    `,
  }),
});

export const Default = meta.story();

export const Freeform = meta.story({
  args: {
    freeform: true,
    placeholder: 'Type any value',
  },
});
