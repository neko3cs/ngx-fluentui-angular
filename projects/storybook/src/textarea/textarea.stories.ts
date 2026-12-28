import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { TextareaMatrix } from './textarea-matrix';
import { TEXTAREA_APPEARANCES, TEXTAREA_RESIZES, TEXTAREA_SIZES } from './textarea-options';
import { TextareaPlayground } from './textarea-playground';
import {
  ReactTextareaMatrix,
  ReactTextareaPlayground,
  type ReactTextareaPlaygroundProps,
} from './textarea.react';

const meta = preview.type<{ args: ReactTextareaPlaygroundProps }>().meta({
  title: 'Textarea',
  render: renderComparison({ react: ReactTextareaPlayground, angular: TextareaPlayground }),
  args: {
    placeholder: 'Placeholder',
    appearance: 'outline',
    size: 'medium',
    resize: 'none',
    disabled: false,
    readonly: false,
    invalid: false,
  },
  argTypes: {
    placeholder: { control: 'text' },
    appearance: { control: 'inline-radio', options: TEXTAREA_APPEARANCES },
    size: { control: 'inline-radio', options: TEXTAREA_SIZES },
    resize: { control: 'inline-radio', options: TEXTAREA_RESIZES },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactTextareaMatrix, angular: TextareaMatrix })({}),
});
