import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { DatePickerMatrix } from './datepicker-matrix';
import { DATEPICKER_APPEARANCES, DATEPICKER_SIZES } from './datepicker-options';
import { DatePickerPlayground } from './datepicker-playground';
import {
  ReactDatePickerMatrix,
  ReactDatePickerPlayground,
  type ReactDatePickerPlaygroundProps,
} from './datepicker.react';

const meta = preview.type<{ args: ReactDatePickerPlaygroundProps }>().meta({
  title: 'DatePicker',
  render: renderComparison({ react: ReactDatePickerPlayground, angular: DatePickerPlayground }),
  args: {
    placeholder: 'Select a date...',
    appearance: 'outline',
    size: 'medium',
    allowTextInput: false,
    showGoToToday: true,
    showWeekNumbers: false,
    showMonthPickerAsOverlay: false,
    disabled: false,
  },
  argTypes: {
    placeholder: { control: 'text' },
    appearance: { control: 'select', options: DATEPICKER_APPEARANCES },
    size: { control: 'inline-radio', options: DATEPICKER_SIZES },
    allowTextInput: { control: 'boolean' },
    showGoToToday: { control: 'boolean' },
    showWeekNumbers: { control: 'boolean' },
    showMonthPickerAsOverlay: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactDatePickerMatrix, angular: DatePickerMatrix })({}),
});
