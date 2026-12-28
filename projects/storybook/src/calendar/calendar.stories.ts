import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { CalendarMatrix } from './calendar-matrix';
import { CALENDAR_ANIMATION_DIRECTIONS, CALENDAR_DATE_RANGE_TYPES } from './calendar-options';
import { CalendarPlayground } from './calendar-playground';
import {
  ReactCalendarMatrix,
  ReactCalendarPlayground,
  type ReactCalendarPlaygroundProps,
} from './calendar.react';

const meta = preview.type<{ args: ReactCalendarPlaygroundProps }>().meta({
  title: 'Calendar',
  render: renderComparison({ react: ReactCalendarPlayground, angular: CalendarPlayground }),
  args: {
    dateRangeType: 'day',
    isMonthPickerVisible: true,
    showMonthPickerAsOverlay: false,
    showGoToToday: true,
    showWeekNumbers: false,
    showSixWeeksByDefault: false,
    highlightCurrentMonth: false,
    highlightSelectedMonth: false,
    showMarkedDays: false,
    animationDirection: 'vertical',
  },
  argTypes: {
    dateRangeType: { control: 'select', options: CALENDAR_DATE_RANGE_TYPES },
    isMonthPickerVisible: { control: 'boolean' },
    showMonthPickerAsOverlay: { control: 'boolean' },
    showGoToToday: { control: 'boolean' },
    showWeekNumbers: { control: 'boolean' },
    showSixWeeksByDefault: { control: 'boolean' },
    highlightCurrentMonth: { control: 'boolean' },
    highlightSelectedMonth: { control: 'boolean' },
    showMarkedDays: { control: 'boolean' },
    animationDirection: { control: 'select', options: CALENDAR_ANIMATION_DIRECTIONS },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactCalendarMatrix, angular: CalendarMatrix })({}),
});
