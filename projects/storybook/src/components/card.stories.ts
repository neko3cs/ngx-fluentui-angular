import { FuiAvatar } from '@neko3cs/ngx-fluentui-angular/avatar';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiCard,
  type FuiCardAppearance,
  FuiCardFooter,
  FuiCardHeader,
  FuiCardHeaderDescription,
  FuiCardHeaderImage,
  type FuiCardOrientation,
  FuiCardPreview,
  type FuiCardSize,
} from '@neko3cs/ngx-fluentui-angular/card';
import preview from '../../.storybook/preview';

interface CardArgs {
  appearance: FuiCardAppearance;
  orientation: FuiCardOrientation;
  size: FuiCardSize;
  interactive: boolean;
  selectable: boolean;
  disabled: boolean;
}

const meta = preview.type<{ args: CardArgs }>().meta({
  title: 'Components/Card',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/card` (`FuiCard`, `FuiCardHeader`, `FuiCardPreview`, `FuiCardFooter`).',
      },
    },
  },
  args: {
    appearance: 'filled',
    orientation: 'vertical',
    size: 'medium',
    interactive: false,
    selectable: false,
    disabled: false,
  },
  argTypes: {
    appearance: {
      control: 'select',
      options: ['filled', 'filled-alternative', 'outline', 'subtle'],
    },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    interactive: { control: 'boolean' },
    selectable: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: {
      imports: [
        FuiAvatar,
        FuiButton,
        FuiCard,
        FuiCardHeader,
        FuiCardHeaderImage,
        FuiCardHeaderDescription,
        FuiCardFooter,
      ],
    },
    props: args,
    template: `
      <div style="max-width: 320px;">
        <fui-card
          [appearance]="appearance"
          [orientation]="orientation"
          [size]="size"
          [interactive]="interactive"
          [selectable]="selectable"
          [disabled]="disabled"
        >
          <fui-card-header>
            <fui-avatar fuiCardHeaderImage name="Fluent UI" color="colorful" shape="square" />
            Fluent 2 Card
            <span fuiCardHeaderDescription>Updated 5 mins ago</span>
          </fui-card-header>
          <p style="margin: 0;">Cards group related information and actions in a single container.</p>
          <fui-card-footer>
            <button fuiButton type="button" appearance="primary">Open</button>
            <button fuiButton type="button">Share</button>
          </fui-card-footer>
        </fui-card>
      </div>
    `,
  }),
});

export const Default = meta.story();

export const Appearances = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: {
      imports: [FuiAvatar, FuiCard, FuiCardHeader, FuiCardHeaderImage, FuiCardPreview],
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px;">
        <fui-card appearance="filled">
          <fui-card-header>
            <fui-avatar fuiCardHeaderImage name="Filled" color="colorful" shape="square" />
            Filled
          </fui-card-header>
        </fui-card>
        <fui-card appearance="filled-alternative">
          <fui-card-header>
            <fui-avatar fuiCardHeaderImage name="Alternative" color="colorful" shape="square" />
            Filled alternative
          </fui-card-header>
        </fui-card>
        <fui-card appearance="outline">
          <fui-card-header>
            <fui-avatar fuiCardHeaderImage name="Outline" color="colorful" shape="square" />
            Outline
          </fui-card-header>
        </fui-card>
        <fui-card appearance="subtle">
          <fui-card-header>
            <fui-avatar fuiCardHeaderImage name="Subtle" color="colorful" shape="square" />
            Subtle
          </fui-card-header>
        </fui-card>
      </div>
    `,
  }),
});
