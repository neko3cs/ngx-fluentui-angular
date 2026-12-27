import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { ListMatrix } from './list-matrix';
import { LIST_NAVIGATION_MODES, LIST_SELECTION_MODES } from './list-options';
import { ListPlayground } from './list-playground';
import { ReactListMatrix, ReactListPlayground, type ReactListPlaygroundProps } from './list.react';

const meta = preview.type<{ args: ReactListPlaygroundProps }>().meta({
  title: 'List',
  render: renderComparison({ react: ReactListPlayground, angular: ListPlayground }),
  args: {
    selectionMode: 'multiselect',
    navigationMode: 'none',
  },
  argTypes: {
    selectionMode: { control: 'inline-radio', options: LIST_SELECTION_MODES },
    navigationMode: { control: 'inline-radio', options: LIST_NAVIGATION_MODES },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactListMatrix, angular: ListMatrix })({}),
});
