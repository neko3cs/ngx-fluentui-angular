import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { TableMatrix } from './table-matrix';
import { TABLE_SELECTION_MODES, TABLE_SIZES } from './table-options';
import { TablePlayground } from './table-playground';
import {
  ReactTableMatrix,
  ReactTablePlayground,
  type ReactTablePlaygroundProps,
} from './table.react';

const meta = preview.type<{ args: ReactTablePlaygroundProps }>().meta({
  title: 'Table',
  render: renderComparison({ react: ReactTablePlayground, angular: TablePlayground }),
  args: {
    size: 'medium',
    sortable: true,
    selectionMode: 'multiselect',
    subtleSelection: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: TABLE_SIZES },
    sortable: { control: 'boolean' },
    selectionMode: { control: 'inline-radio', options: TABLE_SELECTION_MODES },
    subtleSelection: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactTableMatrix, angular: TableMatrix })({}),
});
