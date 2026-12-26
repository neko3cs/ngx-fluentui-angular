import {
  FuiDropdown,
  type FuiDropdownAppearance,
  type FuiDropdownSize,
  FuiOption,
  FuiOptionGroup,
} from '@neko3cs/ngx-fluentui-angular/dropdown';
import preview from '../../.storybook/preview';

interface DropdownArgs {
  appearance: FuiDropdownAppearance;
  size: FuiDropdownSize;
  placeholder: string;
  clearable: boolean;
  disabled: boolean;
}

const meta = preview.type<{ args: DropdownArgs }>().meta({
  title: 'Components/Dropdown',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/dropdown` (`FuiDropdown`, `FuiOption`, `FuiOptionGroup`). Implements Signal Forms `FormValueControl<string>` (or `readonly string[]` with `multiselect`).',
      },
    },
  },
  args: {
    appearance: 'outline',
    size: 'medium',
    placeholder: 'Select an animal',
    clearable: false,
    disabled: false,
  },
  argTypes: {
    appearance: {
      control: 'select',
      options: ['outline', 'underline', 'filled-darker', 'filled-lighter'],
    },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    placeholder: { control: 'text' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiDropdown, FuiOption] },
    props: args,
    template: `
      <fui-dropdown
        [appearance]="appearance"
        [size]="size"
        [placeholder]="placeholder"
        [clearable]="clearable"
        [disabled]="disabled"
        aria-label="Animal"
      >
        <fui-option value="cat">Cat</fui-option>
        <fui-option value="dog">Dog</fui-option>
        <fui-option value="fish" disabled>Fish (disabled)</fui-option>
        <fui-option value="bird">Bird</fui-option>
      </fui-dropdown>
    `,
  }),
});

export const Default = meta.story();

export const GroupedAndMultiselect = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiDropdown, FuiOption, FuiOptionGroup] },
    template: `
      <fui-dropdown multiselect clearable placeholder="Select pets" aria-label="Pets">
        <fui-option-group label="Land">
          <fui-option value="cat">Cat</fui-option>
          <fui-option value="dog">Dog</fui-option>
        </fui-option-group>
        <fui-option-group label="Sea">
          <fui-option value="fish">Fish</fui-option>
        </fui-option-group>
      </fui-dropdown>
    `,
  }),
});
