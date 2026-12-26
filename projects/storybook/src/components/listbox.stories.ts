import { FuiListbox, FuiOption, FuiOptionGroup } from '@neko3cs/ngx-fluentui-angular/dropdown';
import preview from '../../.storybook/preview';

interface ListboxArgs {
  multiselect: boolean;
}

const meta = preview.type<{ args: ListboxArgs }>().meta({
  title: 'Components/Listbox',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/dropdown` (`FuiListbox`, `FuiOption`, `FuiOptionGroup`). Standalone inline listbox supporting single and multi-select.',
      },
    },
  },
  args: {
    multiselect: false,
  },
  argTypes: {
    multiselect: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiListbox, FuiOption, FuiOptionGroup] },
    props: args,
    template: `
      <div style="max-width: 260px;">
        <fui-listbox [multiselect]="multiselect" aria-label="Pets">
          <fui-option-group label="Land">
            <fui-option value="cat">Cat</fui-option>
            <fui-option value="dog">Dog</fui-option>
            <fui-option value="rabbit" disabled>Rabbit (disabled)</fui-option>
          </fui-option-group>
          <fui-option-group label="Air &amp; Sea">
            <fui-option value="bird">Bird</fui-option>
            <fui-option value="fish">Fish</fui-option>
          </fui-option-group>
        </fui-listbox>
      </div>
    `,
  }),
});

export const Default = meta.story();

export const Multiselect = meta.story({
  args: { multiselect: true },
});
