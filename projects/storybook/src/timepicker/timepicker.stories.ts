import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { TimePickerMatrix } from './timepicker-matrix';
import {
  TIMEPICKER_APPEARANCES,
  TIMEPICKER_HOUR_CYCLES,
  TIMEPICKER_INCREMENTS,
  TIMEPICKER_SIZES,
} from './timepicker-options';
import { TimePickerPlayground } from './timepicker-playground';
import {
  ReactTimePickerMatrix,
  ReactTimePickerPlayground,
  type ReactTimePickerPlaygroundProps,
} from './timepicker.react';

const meta = preview.type<{ args: ReactTimePickerPlaygroundProps }>().meta({
  title: 'TimePicker',
  render: renderComparison({ react: ReactTimePickerPlayground, angular: TimePickerPlayground }),
  args: {
    placeholder: 'Select a time...',
    appearance: 'outline',
    size: 'medium',
    startHour: 0,
    endHour: 24,
    increment: 30,
    hourCycle: 'h23',
    showSeconds: false,
    freeform: false,
    clearable: false,
    disabled: false,
  },
  argTypes: {
    placeholder: { control: 'text' },
    appearance: { control: 'select', options: TIMEPICKER_APPEARANCES },
    size: { control: 'inline-radio', options: TIMEPICKER_SIZES },
    startHour: { control: { type: 'number', min: 0, max: 23 } },
    endHour: { control: { type: 'number', min: 1, max: 24 } },
    increment: { control: 'select', options: TIMEPICKER_INCREMENTS },
    hourCycle: { control: 'select', options: TIMEPICKER_HOUR_CYCLES },
    showSeconds: { control: 'boolean' },
    freeform: { control: 'boolean' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactTimePickerMatrix, angular: TimePickerMatrix })({}),
});
