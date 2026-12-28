import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { TextMatrix } from './text-matrix';
import { TEXT_ALIGNS, TEXT_FONTS, TEXT_SIZES, TEXT_WEIGHTS } from './text-options';
import { TextPlayground } from './text-playground';
import { ReactTextMatrix, ReactTextPlayground, type ReactTextPlaygroundProps } from './text.react';

const meta = preview.type<{ args: ReactTextPlaygroundProps }>().meta({
  title: 'Text',
  render: renderComparison({ react: ReactTextPlayground, angular: TextPlayground }),
  args: {
    text: 'The quick brown fox jumps over the lazy dog.',
    size: 300,
    weight: 'regular',
    font: 'base',
    align: 'start',
    italic: false,
    underline: false,
    strikethrough: false,
    truncate: false,
    wrap: true,
    block: false,
  },
  argTypes: {
    text: { control: 'text' },
    size: { control: 'select', options: TEXT_SIZES },
    weight: { control: 'inline-radio', options: TEXT_WEIGHTS },
    font: { control: 'inline-radio', options: TEXT_FONTS },
    align: { control: 'inline-radio', options: TEXT_ALIGNS },
    italic: { control: 'boolean' },
    underline: { control: 'boolean' },
    strikethrough: { control: 'boolean' },
    truncate: { control: 'boolean' },
    wrap: { control: 'boolean' },
    block: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactTextMatrix, angular: TextMatrix })({}),
});
