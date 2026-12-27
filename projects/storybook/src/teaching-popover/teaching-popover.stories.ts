import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { TeachingPopoverMatrix } from './teaching-popover-matrix';
import {
  TEACHING_POPOVER_APPEARANCES,
  TEACHING_POPOVER_FOOTER_LAYOUTS,
  TEACHING_POPOVER_MEDIA_LENGTHS,
} from './teaching-popover-options';
import { TeachingPopoverPlayground } from './teaching-popover-playground';
import {
  ReactTeachingPopoverMatrix,
  ReactTeachingPopoverPlayground,
  type ReactTeachingPopoverPlaygroundProps,
} from './teaching-popover.react';

const meta = preview.type<{ args: ReactTeachingPopoverPlaygroundProps }>().meta({
  title: 'TeachingPopover',
  render: renderComparison({
    react: ReactTeachingPopoverPlayground,
    angular: TeachingPopoverPlayground,
  }),
  args: {
    appearance: 'normal',
    mediaLength: 'medium',
    footerLayout: 'horizontal',
    withArrow: true,
  },
  argTypes: {
    appearance: { control: 'inline-radio', options: TEACHING_POPOVER_APPEARANCES },
    mediaLength: { control: 'inline-radio', options: TEACHING_POPOVER_MEDIA_LENGTHS },
    footerLayout: { control: 'inline-radio', options: TEACHING_POPOVER_FOOTER_LAYOUTS },
    withArrow: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () =>
    renderComparison({
      react: ReactTeachingPopoverMatrix,
      angular: TeachingPopoverMatrix,
    })({}),
});
