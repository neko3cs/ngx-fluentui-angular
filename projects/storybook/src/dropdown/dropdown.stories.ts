import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { DropdownMatrix } from './dropdown-matrix';
import { DROPDOWN_APPEARANCES, DROPDOWN_SIZES } from './dropdown-options';
import { DropdownPlayground } from './dropdown-playground';
import {
  ReactDropdownMatrix,
  ReactDropdownPlayground,
  type ReactDropdownPlaygroundProps,
} from './dropdown.react';

const meta = preview.type<{ args: ReactDropdownPlaygroundProps }>().meta({
  title: 'Comparison/Dropdown',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactDropdownPlayground, angular: DropdownPlayground }),
  args: {
    placeholder: 'Select an animal',
    appearance: 'outline',
    size: 'medium',
    multiselect: false,
    clearable: false,
    inlinePopup: false,
    disabled: false,
    invalid: false,
  },
  argTypes: {
    placeholder: { control: 'text' },
    appearance: { control: 'select', options: DROPDOWN_APPEARANCES },
    size: { control: 'inline-radio', options: DROPDOWN_SIZES },
    multiselect: { control: 'boolean' },
    clearable: { control: 'boolean', description: 'React v9 ignores it with multiselect' },
    inlinePopup: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactDropdownMatrix, angular: DropdownMatrix })({}),
});
