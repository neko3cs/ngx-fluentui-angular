import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { BreadcrumbMatrix } from './breadcrumb-matrix';
import { BREADCRUMB_FOCUS_MODES, BREADCRUMB_SIZES } from './breadcrumb-options';
import { BreadcrumbPlayground } from './breadcrumb-playground';
import {
  ReactBreadcrumbMatrix,
  ReactBreadcrumbPlayground,
  type ReactBreadcrumbPlaygroundProps,
} from './breadcrumb.react';

const meta = preview.type<{ args: ReactBreadcrumbPlaygroundProps }>().meta({
  title: 'Breadcrumb',
  render: renderComparison({ react: ReactBreadcrumbPlayground, angular: BreadcrumbPlayground }),
  args: {
    size: 'medium',
    focusMode: 'tab',
  },
  argTypes: {
    size: { control: 'inline-radio', options: BREADCRUMB_SIZES },
    focusMode: { control: 'inline-radio', options: BREADCRUMB_FOCUS_MODES },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactBreadcrumbMatrix, angular: BreadcrumbMatrix })({}),
});
