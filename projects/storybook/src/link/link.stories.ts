import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { LinkMatrix } from './link-matrix';
import { LINK_APPEARANCES } from './link-options';
import { LinkPlayground } from './link-playground';
import { ReactLinkMatrix, ReactLinkPlayground, type ReactLinkPlaygroundProps } from './link.react';

const meta = preview.type<{ args: ReactLinkPlaygroundProps }>().meta({
  title: 'Link',
  render: renderComparison({ react: ReactLinkPlayground, angular: LinkPlayground }),
  args: {
    text: 'This is a link',
    appearance: 'default',
    inline: false,
    disabled: false,
    disabledFocusable: false,
    asButton: false,
  },
  argTypes: {
    text: { control: 'text' },
    appearance: { control: 'inline-radio', options: LINK_APPEARANCES },
    inline: { control: 'boolean' },
    disabled: { control: 'boolean' },
    disabledFocusable: { control: 'boolean' },
    asButton: { control: 'boolean' },
  },
});

export const Playground = meta.story();

export const Matrix = meta.story({
  parameters: { controls: { disable: true } },
  render: () => renderComparison({ react: ReactLinkMatrix, angular: LinkMatrix })({}),
});
