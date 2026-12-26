import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { CARD_APPEARANCES, CARD_FOCUS_MODES, CARD_ORIENTATIONS, CARD_SIZES } from './card-options';
import { CardPlayground } from './card-playground';
import { ReactCardPlayground, type ReactCardPlaygroundProps } from './card.react';

const meta = preview.type<{ args: ReactCardPlaygroundProps }>().meta({
  title: 'Comparison/Card',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactCardPlayground, angular: CardPlayground }),
  args: {
    appearance: 'filled',
    size: 'medium',
    orientation: 'vertical',
    focusMode: 'no-tab',
    selectable: false,
    floatingAction: false,
    preview: false,
    disabled: false,
  },
  argTypes: {
    appearance: { control: 'select', options: CARD_APPEARANCES },
    size: { control: 'select', options: CARD_SIZES },
    orientation: { control: 'select', options: CARD_ORIENTATIONS },
    focusMode: { control: 'select', options: CARD_FOCUS_MODES },
    selectable: { control: 'boolean' },
    floatingAction: { control: 'boolean' },
    preview: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
});

export const Playground = meta.story();
