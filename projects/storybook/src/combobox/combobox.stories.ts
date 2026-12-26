import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { ComboboxMatrix } from './combobox-matrix';
import { DROPDOWN_APPEARANCES, DROPDOWN_SIZES } from '../dropdown/dropdown-options';
import { ComboboxPlayground } from './combobox-playground';
import {
  ReactComboboxMatrix,
  ReactComboboxPlayground,
  type ReactComboboxPlaygroundProps,
} from './combobox.react';

const meta = preview.type<{ args: ReactComboboxPlaygroundProps }>().meta({
  title: 'Comparison/Combobox',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactComboboxPlayground, angular: ComboboxPlayground }),
  args: {
    placeholder: 'Select an animal',
    appearance: 'outline',
    size: 'medium',
    multiselect: false,
    freeform: false,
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
    freeform: { control: 'boolean' },
    clearable: { control: 'boolean', description: 'React v9 ignores it with multiselect' },
    inlinePopup: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactComboboxMatrix, angular: ComboboxMatrix })({}),
});
