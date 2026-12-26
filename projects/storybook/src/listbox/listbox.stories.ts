import preview from '../../.storybook/preview';
import { renderComparison } from '../comparison/render-comparison';
import { ListboxPlayground } from './listbox-playground';
import { ReactListboxPlayground, type ReactListboxPlaygroundProps } from './listbox.react';

const meta = preview.type<{ args: ReactListboxPlaygroundProps }>().meta({
  title: 'Comparison/Listbox',
  parameters: { layout: 'fullscreen' },
  render: renderComparison({ react: ReactListboxPlayground, angular: ListboxPlayground }),
  args: { multiselect: false, disableAutoFocus: false },
  argTypes: {
    multiselect: { control: 'boolean' },
    disableAutoFocus: { control: 'boolean' },
  },
});

export const Playground = meta.story();
