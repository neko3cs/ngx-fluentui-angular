import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiPopover,
  type FuiPopoverAppearance,
  type FuiPopoverSize,
  FuiPopoverSurface,
  FuiPopoverTrigger,
  type FuiPositioning,
} from '@neko3cs/ngx-fluentui-angular/popover';
import preview from '../../.storybook/preview';

interface PopoverArgs {
  appearance: FuiPopoverAppearance;
  size: FuiPopoverSize;
  positioning: FuiPositioning;
  withArrow: boolean;
  trapFocus: boolean;
  openOnHover: boolean;
}

const meta = preview.type<{ args: PopoverArgs }>().meta({
  title: 'Components/Popover',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/popover` (`FuiPopover`, `FuiPopoverTrigger`, `FuiPopoverSurface`).',
      },
    },
  },
  args: {
    appearance: 'normal',
    size: 'medium',
    positioning: 'below-start',
    withArrow: true,
    trapFocus: false,
    openOnHover: false,
  },
  argTypes: {
    appearance: { control: 'inline-radio', options: ['normal', 'inverted'] },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    positioning: {
      control: 'select',
      options: [
        'above',
        'below',
        'before',
        'after',
        'below-start',
        'below-end',
        'above-start',
        'above-end',
      ],
    },
    withArrow: { control: 'boolean' },
    trapFocus: { control: 'boolean' },
    openOnHover: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiButton, FuiPopover, FuiPopoverTrigger, FuiPopoverSurface] },
    props: args,
    template: `
      <fui-popover
        [appearance]="appearance"
        [size]="size"
        [positioning]="positioning"
        [withArrow]="withArrow"
        [trapFocus]="trapFocus"
        [openOnHover]="openOnHover"
      >
        <button fuiButton type="button" fuiPopoverTrigger>Toggle popover</button>
        <ng-template fuiPopoverSurface aria-label="Popover content">
          <h4 style="margin: 0 0 8px;">Popover title</h4>
          <p style="margin: 0;">Contextual information anchored to the trigger.</p>
        </ng-template>
      </fui-popover>
    `,
  }),
});

export const Default = meta.story();
