import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  type FuiPositioning,
  FuiTooltip,
  type FuiTooltipAppearance,
  type FuiTooltipRelationship,
} from '@neko3cs/ngx-fluentui-angular/tooltip';
import preview from '../../.storybook/preview';

interface TooltipArgs {
  content: string;
  appearance: FuiTooltipAppearance;
  relationship: FuiTooltipRelationship;
  positioning: FuiPositioning;
  withArrow: boolean;
}

const meta = preview.type<{ args: TooltipArgs }>().meta({
  title: 'Components/Tooltip',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/tooltip` (`[fuiTooltip]`). Shown on hover and keyboard focus; dismissed with `Escape`.',
      },
    },
  },
  args: {
    content: 'Example tooltip',
    appearance: 'normal',
    relationship: 'description',
    positioning: 'above',
    withArrow: true,
  },
  argTypes: {
    content: { control: 'text' },
    appearance: { control: 'inline-radio', options: ['normal', 'inverted'] },
    relationship: { control: 'inline-radio', options: ['label', 'description', 'inaccessible'] },
    positioning: {
      control: 'select',
      options: [
        'above',
        'below',
        'before',
        'after',
        'above-start',
        'above-end',
        'below-start',
        'below-end',
      ],
    },
    withArrow: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiButton, FuiTooltip] },
    props: args,
    template: `
      <div style="padding: 32px 0;">
        <button
          fuiButton
          type="button"
          [fuiTooltip]="content"
          [fuiTooltipAppearance]="appearance"
          [fuiTooltipRelationship]="relationship"
          [fuiTooltipPositioning]="positioning"
          [fuiTooltipWithArrow]="withArrow"
        >
          Hover or focus me
        </button>
      </div>
    `,
  }),
});

export const Default = meta.story();

export const Inverted = meta.story({
  args: {
    content: 'Inverted tooltip',
    appearance: 'inverted',
  },
});
