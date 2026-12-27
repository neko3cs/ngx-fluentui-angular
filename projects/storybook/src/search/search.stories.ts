import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { SearchMatrix } from './search-matrix';
import { SEARCH_APPEARANCES, SEARCH_SIZES } from './search-options';
import { SearchPlayground } from './search-playground';
import {
  ReactSearchMatrix,
  ReactSearchPlayground,
  type ReactSearchPlaygroundProps,
} from './search.react';

const meta = preview.type<{ args: ReactSearchPlaygroundProps }>().meta({
  title: 'SearchBox',
  render: renderComparison({ react: ReactSearchPlayground, angular: SearchPlayground }),
  args: {
    placeholder: 'Search',
    appearance: 'outline',
    size: 'medium',
    contentBefore: '',
    contentAfter: '',
    disabled: false,
    readonly: false,
    invalid: false,
  },
  argTypes: {
    placeholder: { control: 'text' },
    appearance: { control: 'select', options: SEARCH_APPEARANCES },
    size: { control: 'inline-radio', options: SEARCH_SIZES },
    contentBefore: { control: 'text' },
    contentAfter: { control: 'text' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactSearchMatrix, angular: SearchMatrix })({}),
});
