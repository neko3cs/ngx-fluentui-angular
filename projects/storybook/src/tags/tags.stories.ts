import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { TagsMatrix } from './tags-matrix';
import { TAG_APPEARANCES, TAG_SHAPES, TAG_SIZES } from './tags-options';
import { TagsPlayground } from './tags-playground';
import { ReactTagsMatrix, ReactTagsPlayground, type ReactTagsPlaygroundProps } from './tags.react';

const meta = preview.type<{ args: ReactTagsPlaygroundProps }>().meta({
  title: 'Tags',
  render: renderComparison({ react: ReactTagsPlayground, angular: TagsPlayground }),
  args: {
    label: 'Primary text',
    appearance: 'filled',
    size: 'medium',
    shape: 'rounded',
    dismissible: true,
    selected: false,
    disabled: false,
  },
  argTypes: {
    label: { control: 'text' },
    appearance: { control: 'inline-radio', options: TAG_APPEARANCES },
    size: { control: 'inline-radio', options: TAG_SIZES },
    shape: { control: 'inline-radio', options: TAG_SHAPES },
    dismissible: { control: 'boolean' },
    selected: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactTagsMatrix, angular: TagsMatrix })({}),
});
