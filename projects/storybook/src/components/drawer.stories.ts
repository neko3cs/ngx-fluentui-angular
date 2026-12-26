import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiDialogTrigger,
  FuiDrawerBody,
  FuiDrawerContent,
  FuiDrawerFooter,
  FuiDrawerHeader,
  FuiDrawerHeaderTitle,
  type FuiDrawerPosition,
  type FuiDrawerSize,
  FuiInlineDrawer,
  FuiOverlayDrawer,
} from '@neko3cs/ngx-fluentui-angular/drawer';
import preview from '../../.storybook/preview';

interface DrawerArgs {
  position: FuiDrawerPosition;
  size: FuiDrawerSize;
}

const meta = preview.type<{ args: DrawerArgs }>().meta({
  title: 'Components/Drawer',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/drawer` (`FuiOverlayDrawer`, `FuiInlineDrawer`, `FuiDrawer`).',
      },
    },
  },
  args: {
    position: 'start',
    size: 'small',
  },
  argTypes: {
    position: { control: 'inline-radio', options: ['start', 'end', 'bottom'] },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large', 'full'] },
  },
  render: (args) => ({
    moduleMetadata: {
      imports: [
        FuiButton,
        FuiDialogTrigger,
        FuiOverlayDrawer,
        FuiDrawerContent,
        FuiDrawerHeader,
        FuiDrawerHeaderTitle,
        FuiDrawerBody,
        FuiDrawerFooter,
      ],
    },
    props: args,
    template: `
      <fui-overlay-drawer [position]="position" [size]="size">
        <button fuiButton type="button" appearance="primary" fuiDialogTrigger>Open drawer</button>
        <ng-template fuiDrawerContent>
          <fui-drawer-header>
            <fui-drawer-header-title>Overlay Drawer</fui-drawer-header-title>
          </fui-drawer-header>
          <fui-drawer-body>
            <p>Drawer content anchored to the {{ position }} edge.</p>
          </fui-drawer-body>
          <fui-drawer-footer>
            <button fuiButton type="button" appearance="primary" fuiDialogTrigger>Done</button>
          </fui-drawer-footer>
        </ng-template>
      </fui-overlay-drawer>
    `,
  }),
});

export const Default = meta.story();

export const Inline = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: {
      imports: [
        FuiInlineDrawer,
        FuiDrawerContent,
        FuiDrawerHeader,
        FuiDrawerHeaderTitle,
        FuiDrawerBody,
      ],
    },
    template: `
      <div style="display: flex; height: 220px; border: 1px solid var(--colorNeutralStroke2); overflow: hidden;">
        <fui-inline-drawer separator [open]="true">
          <ng-template fuiDrawerContent>
            <fui-drawer-header>
              <fui-drawer-header-title>Inline Drawer</fui-drawer-header-title>
            </fui-drawer-header>
            <fui-drawer-body>Navigation or inspector panel.</fui-drawer-body>
          </ng-template>
        </fui-inline-drawer>
        <div style="padding: 16px;">Main page content</div>
      </div>
    `,
  }),
});
