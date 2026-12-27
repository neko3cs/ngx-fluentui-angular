import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { OverflowMatrix } from './overflow-matrix';
import { OVERFLOW_DIRECTIONS } from './overflow-options';
import { OverflowPlayground } from './overflow-playground';
import {
  ReactOverflowMatrix,
  ReactOverflowPlayground,
  type ReactOverflowPlaygroundProps,
} from './overflow.react';

const meta = preview.type<{ args: ReactOverflowPlaygroundProps }>().meta({
  title: 'Overflow',
  render: renderComparison({ react: ReactOverflowPlayground, angular: OverflowPlayground }),
  args: {
    width: 320,
    overflowDirection: 'end',
    minimumVisible: 1,
  },
  argTypes: {
    width: { control: { type: 'range', min: 180, max: 560, step: 20 } },
    overflowDirection: { control: 'inline-radio', options: OVERFLOW_DIRECTIONS },
    minimumVisible: { control: { type: 'number', min: 0, max: 5 } },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactOverflowMatrix, angular: OverflowMatrix })({}),
});
