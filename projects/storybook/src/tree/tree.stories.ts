import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { TreeMatrix } from './tree-matrix';
import { TREE_APPEARANCES, TREE_SELECTION_MODES, TREE_SIZES } from './tree-options';
import { TreePlayground } from './tree-playground';
import { ReactTreeMatrix, ReactTreePlayground, type ReactTreePlaygroundProps } from './tree.react';

const meta = preview.type<{ args: ReactTreePlaygroundProps }>().meta({
  title: 'Tree',
  render: renderComparison({ react: ReactTreePlayground, angular: TreePlayground }),
  args: {
    size: 'medium',
    appearance: 'subtle',
    selectionMode: 'none',
  },
  argTypes: {
    size: { control: 'inline-radio', options: TREE_SIZES },
    appearance: { control: 'inline-radio', options: TREE_APPEARANCES },
    selectionMode: { control: 'inline-radio', options: TREE_SELECTION_MODES },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactTreeMatrix, angular: TreeMatrix })({}),
});
