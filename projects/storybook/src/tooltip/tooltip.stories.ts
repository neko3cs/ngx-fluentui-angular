import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { TooltipMatrix } from './tooltip-matrix';
import {
  TOOLTIP_APPEARANCES,
  TOOLTIP_POSITIONINGS,
  TOOLTIP_RELATIONSHIPS,
} from './tooltip-options';
import { TooltipPlayground } from './tooltip-playground';
import {
  ReactTooltipMatrix,
  ReactTooltipPlayground,
  type ReactTooltipPlaygroundProps,
} from './tooltip.react';

const meta = preview.type<{ args: ReactTooltipPlaygroundProps }>().meta({
  title: 'Tooltip',
  render: renderComparison({ react: ReactTooltipPlayground, angular: TooltipPlayground }),
  args: {
    content: 'Example tooltip',
    appearance: 'normal',
    relationship: 'description',
    positioning: 'above',
    withArrow: false,
  },
  argTypes: {
    content: { control: 'text' },
    appearance: { control: 'inline-radio', options: TOOLTIP_APPEARANCES },
    relationship: { control: 'inline-radio', options: TOOLTIP_RELATIONSHIPS },
    positioning: { control: 'select', options: TOOLTIP_POSITIONINGS },
    withArrow: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactTooltipMatrix, angular: TooltipMatrix })({}),
});
