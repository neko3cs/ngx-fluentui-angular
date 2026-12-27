import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { ToolbarMatrix } from './toolbar-matrix';
import { TOOLBAR_SIZES } from './toolbar-options';
import { ToolbarPlayground } from './toolbar-playground';
import {
  ReactToolbarMatrix,
  ReactToolbarPlayground,
  type ReactToolbarPlaygroundProps,
} from './toolbar.react';

const meta = preview.type<{ args: ReactToolbarPlaygroundProps }>().meta({
  title: 'Toolbar',
  render: renderComparison({ react: ReactToolbarPlayground, angular: ToolbarPlayground }),
  args: {
    size: 'medium',
    vertical: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: TOOLBAR_SIZES },
    vertical: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactToolbarMatrix, angular: ToolbarMatrix })({}),
});
