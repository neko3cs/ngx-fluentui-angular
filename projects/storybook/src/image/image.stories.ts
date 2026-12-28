import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { ImageMatrix } from './image-matrix';
import { IMAGE_FITS, IMAGE_SHAPES } from './image-options';
import { ImagePlayground } from './image-playground';
import {
  ReactImageMatrix,
  ReactImagePlayground,
  type ReactImagePlaygroundProps,
} from './image.react';

const meta = preview.type<{ args: ReactImagePlaygroundProps }>().meta({
  title: 'Image',
  render: renderComparison({ react: ReactImagePlayground, angular: ImagePlayground }),
  args: {
    fit: 'default',
    shape: 'square',
    bordered: false,
    shadow: false,
    block: false,
  },
  argTypes: {
    fit: { control: 'select', options: IMAGE_FITS },
    shape: { control: 'inline-radio', options: IMAGE_SHAPES },
    bordered: { control: 'boolean' },
    shadow: { control: 'boolean' },
    block: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactImageMatrix, angular: ImageMatrix })({}),
});
