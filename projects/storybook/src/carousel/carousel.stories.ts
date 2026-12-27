import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { CarouselMatrix } from './carousel-matrix';
import {
  CAROUSEL_APPEARANCES,
  CAROUSEL_NAV_APPEARANCES,
  CAROUSEL_NAV_LAYOUTS,
} from './carousel-options';
import { CarouselPlayground } from './carousel-playground';
import {
  ReactCarouselMatrix,
  ReactCarouselPlayground,
  type ReactCarouselPlaygroundProps,
} from './carousel.react';

const meta = preview.type<{ args: ReactCarouselPlaygroundProps }>().meta({
  title: 'Carousel',
  render: renderComparison({ react: ReactCarouselPlayground, angular: CarouselPlayground }),
  args: {
    appearance: 'flat',
    layout: 'inline',
    navAppearance: 'default',
    circular: true,
    draggable: false,
  },
  argTypes: {
    appearance: { control: 'inline-radio', options: CAROUSEL_APPEARANCES },
    layout: { control: 'select', options: CAROUSEL_NAV_LAYOUTS },
    navAppearance: { control: 'inline-radio', options: CAROUSEL_NAV_APPEARANCES },
    circular: { control: 'boolean' },
    draggable: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactCarouselMatrix, angular: CarouselMatrix })({}),
});
