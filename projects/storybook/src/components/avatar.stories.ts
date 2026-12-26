import {
  FuiAvatar,
  type FuiAvatarColor,
  FuiAvatarGroup,
  FuiAvatarGroupItem,
  FuiAvatarGroupPopover,
  type FuiAvatarShape,
  type FuiAvatarSize,
} from '@neko3cs/ngx-fluentui-angular/avatar';
import preview from '../../.storybook/preview';

interface AvatarArgs {
  name: string;
  size: FuiAvatarSize;
  shape: FuiAvatarShape;
  color: FuiAvatarColor;
}

const meta = preview.type<{ args: AvatarArgs }>().meta({
  title: 'Components/Avatar',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/avatar` (`FuiAvatar`, `FuiAvatarGroup`, `FuiAvatarGroupItem`, `FuiAvatarGroupPopover`).',
      },
    },
  },
  args: {
    name: 'Katri Athokas',
    size: 40,
    shape: 'circular',
    color: 'colorful',
  },
  argTypes: {
    name: { control: 'text' },
    size: {
      control: 'select',
      options: [16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96, 120, 128],
    },
    shape: { control: 'inline-radio', options: ['circular', 'square'] },
    color: { control: 'select', options: ['neutral', 'brand', 'colorful'] },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiAvatar] },
    props: args,
    template: `
      <fui-avatar [name]="name" [size]="size" [shape]="shape" [color]="color" presence="available" />
    `,
  }),
});

export const Default = meta.story();

export const AvatarGroup = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiAvatarGroup, FuiAvatarGroupItem, FuiAvatarGroupPopover] },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: center;">
        <fui-avatar-group layout="spread" aria-label="Spread team" [size]="40">
          <fui-avatar-group-item name="Mona Kane" />
          <fui-avatar-group-item name="Cecil Folk" />
          <fui-avatar-group-item name="Allan Munger" />
          <fui-avatar-group-popover>
            <fui-avatar-group-item name="Daisy Phillips" />
            <fui-avatar-group-item name="Erik Nason" />
          </fui-avatar-group-popover>
        </fui-avatar-group>
        <fui-avatar-group layout="stack" aria-label="Stacked team" [size]="40">
          <fui-avatar-group-item name="Mona Kane" />
          <fui-avatar-group-item name="Cecil Folk" />
          <fui-avatar-group-item name="Allan Munger" />
        </fui-avatar-group>
        <fui-avatar-group layout="pie" aria-label="Pie team" [size]="40">
          <fui-avatar-group-item name="Mona Kane" />
          <fui-avatar-group-item name="Cecil Folk" />
          <fui-avatar-group-item name="Allan Munger" />
        </fui-avatar-group>
      </div>
    `,
  }),
});
