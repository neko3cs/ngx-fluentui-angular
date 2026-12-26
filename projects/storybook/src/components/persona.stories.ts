import {
  FuiPersona,
  type FuiPersonaSize,
  type FuiPersonaTextPosition,
} from '@neko3cs/ngx-fluentui-angular/persona';
import preview from '../../.storybook/preview';

interface PersonaArgs {
  name: string;
  secondaryText: string;
  size: FuiPersonaSize;
  textPosition: FuiPersonaTextPosition;
  presenceOnly: boolean;
}

const meta = preview.type<{ args: PersonaArgs }>().meta({
  title: 'Components/Persona',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/persona` (`FuiPersona`). Displays an avatar or presence badge alongside up to four lines of text.',
      },
    },
  },
  args: {
    name: 'Kevin Sturgis',
    secondaryText: 'Available',
    size: 'medium',
    textPosition: 'after',
    presenceOnly: false,
  },
  argTypes: {
    name: { control: 'text' },
    secondaryText: { control: 'text' },
    size: {
      control: 'select',
      options: ['extra-small', 'small', 'medium', 'large', 'extra-large', 'huge'],
    },
    textPosition: { control: 'inline-radio', options: ['before', 'after', 'below'] },
    presenceOnly: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiPersona] },
    props: args,
    template: `
      <fui-persona
        [name]="name"
        [secondaryText]="secondaryText"
        [size]="size"
        [textPosition]="textPosition"
        [presenceOnly]="presenceOnly"
        presence="available"
      />
    `,
  }),
});

export const Default = meta.story();

export const Sizes = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiPersona] },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: center;">
        <fui-persona size="extra-small" name="Kevin Sturgis" secondaryText="Extra small" presence="available" />
        <fui-persona size="small" name="Kevin Sturgis" secondaryText="Small" presence="available" />
        <fui-persona size="medium" name="Kevin Sturgis" secondaryText="Medium" presence="available" />
        <fui-persona size="large" name="Kevin Sturgis" secondaryText="Large" presence="available" />
        <fui-persona size="extra-large" name="Kevin Sturgis" secondaryText="Extra large" presence="available" />
      </div>
    `,
  }),
});
