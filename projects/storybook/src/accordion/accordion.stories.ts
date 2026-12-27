import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { AccordionMatrix } from './accordion-matrix';
import { ACCORDION_EXPAND_ICON_POSITIONS, ACCORDION_HEADER_SIZES } from './accordion-options';
import { AccordionPlayground } from './accordion-playground';
import {
  ReactAccordionMatrix,
  ReactAccordionPlayground,
  type ReactAccordionPlaygroundProps,
} from './accordion.react';

const meta = preview.type<{ args: ReactAccordionPlaygroundProps }>().meta({
  title: 'Accordion',
  render: renderComparison({ react: ReactAccordionPlayground, angular: AccordionPlayground }),
  args: {
    multiple: false,
    collapsible: true,
    size: 'medium',
    expandIconPosition: 'start',
    inline: false,
    disabledSecond: false,
  },
  argTypes: {
    multiple: { control: 'boolean' },
    collapsible: { control: 'boolean' },
    size: { control: 'inline-radio', options: ACCORDION_HEADER_SIZES },
    expandIconPosition: { control: 'inline-radio', options: ACCORDION_EXPAND_ICON_POSITIONS },
    inline: { control: 'boolean' },
    disabledSecond: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactAccordionMatrix, angular: AccordionMatrix })({}),
});
