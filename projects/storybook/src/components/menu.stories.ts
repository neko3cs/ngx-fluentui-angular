import { FuiMenuButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiMenu,
  FuiMenuDivider,
  FuiMenuGroup,
  FuiMenuGroupHeader,
  FuiMenuItem,
  FuiMenuItemCheckbox,
  FuiMenuItemRadio,
  FuiMenuItemSwitch,
  FuiMenuList,
  FuiMenuPopover,
  FuiMenuTrigger,
} from '@neko3cs/ngx-fluentui-angular/menu';
import preview from '../../.storybook/preview';

interface MenuArgs {
  openOnHover: boolean;
  inline: boolean;
}

const meta = preview.type<{ args: MenuArgs }>().meta({
  title: 'Components/Menu',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/menu` (`FuiMenu`, `FuiMenuTrigger`, `FuiMenuPopover`, `FuiMenuList`, `FuiMenuItem`, `FuiMenuItemCheckbox`, `FuiMenuItemRadio`, `FuiMenuItemSwitch`, `FuiMenuSplitGroup`).',
      },
    },
  },
  args: {
    openOnHover: false,
    inline: false,
  },
  argTypes: {
    openOnHover: { control: 'boolean' },
    inline: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: {
      imports: [
        FuiMenuButton,
        FuiMenu,
        FuiMenuTrigger,
        FuiMenuPopover,
        FuiMenuList,
        FuiMenuItem,
        FuiMenuDivider,
      ],
    },
    props: args,
    template: `
      <fui-menu [openOnHover]="openOnHover" [inline]="inline">
        <button fuiMenuButton type="button" fuiMenuTrigger>File</button>
        <ng-template fuiMenuPopover>
          <fui-menu-list>
            <fui-menu-item secondaryContent="Ctrl+N">New</fui-menu-item>
            <fui-menu-item subText="From this device">Open</fui-menu-item>
            <fui-menu-item disabled>Save</fui-menu-item>
            <fui-menu-divider />
            <fui-menu>
              <fui-menu-item fuiMenuTrigger>Export</fui-menu-item>
              <ng-template fuiMenuPopover>
                <fui-menu-list>
                  <fui-menu-item>PDF</fui-menu-item>
                  <fui-menu-item>PNG</fui-menu-item>
                </fui-menu-list>
              </ng-template>
            </fui-menu>
          </fui-menu-list>
        </ng-template>
      </fui-menu>
    `,
  }),
});

export const Default = meta.story();

export const SelectionAndSwitches = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: {
      imports: [
        FuiMenuButton,
        FuiMenu,
        FuiMenuTrigger,
        FuiMenuPopover,
        FuiMenuList,
        FuiMenuGroup,
        FuiMenuGroupHeader,
        FuiMenuDivider,
        FuiMenuItemCheckbox,
        FuiMenuItemRadio,
        FuiMenuItemSwitch,
      ],
    },
    template: `
      <fui-menu>
        <button fuiMenuButton type="button" fuiMenuTrigger>View options</button>
        <ng-template fuiMenuPopover>
          <fui-menu-list hasCheckmarks>
            <fui-menu-group>
              <fui-menu-group-header>Show</fui-menu-group-header>
              <fui-menu-item-checkbox name="show" value="ruler">Ruler</fui-menu-item-checkbox>
              <fui-menu-item-checkbox name="show" value="grid">Grid</fui-menu-item-checkbox>
            </fui-menu-group>
            <fui-menu-divider />
            <fui-menu-group>
              <fui-menu-group-header>Density</fui-menu-group-header>
              <fui-menu-item-radio name="density" value="compact">Compact</fui-menu-item-radio>
              <fui-menu-item-radio name="density" value="comfortable">Comfortable</fui-menu-item-radio>
            </fui-menu-group>
            <fui-menu-divider />
            <fui-menu-item-switch name="autoSave" value="on">Auto-save</fui-menu-item-switch>
          </fui-menu-list>
        </ng-template>
      </fui-menu>
    `,
  }),
});
