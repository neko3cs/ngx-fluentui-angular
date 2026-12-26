import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { PopoverMatrix } from './popover-matrix';
import { POPOVER_APPEARANCES, POPOVER_POSITIONS, POPOVER_SIZES } from './popover-options';
import { PopoverPlayground } from './popover-playground';
import {
  ReactPopoverMatrix,
  ReactPopoverPlayground,
  type ReactPopoverPlaygroundProps,
} from './popover.react';

const meta = preview.type<{ args: ReactPopoverPlaygroundProps }>().meta({
  title: 'Comparison/Popover',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactPopoverPlayground, angular: PopoverPlayground }),
  args: {
    positioning: 'above',
    coverTarget: false,
    inline: false,
    withArrow: false,
    trapFocus: false,
    openOnHover: false,
    appearance: 'normal',
    size: 'medium',
  },
  argTypes: {
    positioning: { control: 'select', options: POPOVER_POSITIONS },
    coverTarget: { control: 'boolean' },
    inline: { control: 'boolean' },
    withArrow: { control: 'boolean' },
    trapFocus: { control: 'boolean' },
    openOnHover: { control: 'boolean' },
    appearance: { control: 'inline-radio', options: POPOVER_APPEARANCES },
    size: { control: 'inline-radio', options: POPOVER_SIZES },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactPopoverMatrix, angular: PopoverMatrix })({}),
});
