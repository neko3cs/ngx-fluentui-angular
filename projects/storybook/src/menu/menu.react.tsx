import {
  Button,
  Menu,
  MenuDivider,
  MenuGroup,
  MenuGroupHeader,
  MenuItem,
  MenuItemCheckbox,
  MenuItemRadio,
  MenuItemSwitch,
  MenuList,
  MenuPopover,
  type MenuProps,
  MenuSplitGroup,
  MenuTrigger,
} from '@fluentui/react-components';

const icon = (
  <svg viewBox="0 0 20 20" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <path d="M9 3h2v6h6v2h-6v6H9v-6H3V9h6z" />
  </svg>
);

const submenuItems = (
  <MenuPopover>
    <MenuList>
      <MenuItem>Browser</MenuItem>
      <MenuItem>Desktop app</MenuItem>
      <MenuItem>Editor</MenuItem>
      <MenuItem>Terminal</MenuItem>
    </MenuList>
  </MenuPopover>
);

export type ReactMenuPlaygroundProps = Required<
  Pick<MenuProps, 'inline' | 'openOnHover' | 'persistOnItemClick' | 'hasIcons' | 'hasCheckmarks'>
> & { safeZone: boolean };

export function ReactMenuPlayground({ safeZone, ...props }: ReactMenuPlaygroundProps) {
  // `safeZone` is implemented in v9.75.3, but missing from the type of the props.
  const safeZoneProps = { safeZone } as Partial<MenuProps>;
  return (
    <Menu {...props}>
      <MenuTrigger disableButtonEnhancement>
        <Button>Open menu</Button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MenuItem secondaryContent="Ctrl+N">New</MenuItem>
          <MenuSplitGroup>
            <MenuItem>Open</MenuItem>
            <Menu {...safeZoneProps}>
              <MenuTrigger disableButtonEnhancement>
                <MenuItem aria-label="Open with" />
              </MenuTrigger>
              {submenuItems}
            </Menu>
          </MenuSplitGroup>
          <Menu {...safeZoneProps}>
            <MenuTrigger disableButtonEnhancement>
              <MenuItem>Share</MenuItem>
            </MenuTrigger>
            {submenuItems}
          </Menu>
          <Menu {...safeZoneProps}>
            <MenuTrigger disableButtonEnhancement>
              <MenuItem>Export</MenuItem>
            </MenuTrigger>
            {submenuItems}
          </Menu>
          <MenuItem disabled>Disabled</MenuItem>
          <MenuItemSwitch name="network" value="wifi">
            Wi-Fi
          </MenuItemSwitch>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
}

const submenuTrigger = (label: string, subText?: string, text?: string) => (
  <Menu>
    <MenuTrigger disableButtonEnhancement>
      <MenuItem aria-label={label} subText={subText}>
        {text}
      </MenuItem>
    </MenuTrigger>
    {submenuItems}
  </Menu>
);

export function ReactMenuMatrix() {
  return (
    <MenuList
      className="sb-menu"
      defaultCheckedValues={{ check: ['on'], radio: ['on'], switch: ['on', 'sub', 'disabled-on'] }}
    >
      <MenuItem icon={icon} secondaryContent="Ctrl+N">
        Icon and shortcut
      </MenuItem>
      <MenuItem subText="Description">Sub text</MenuItem>
      <MenuItem disabled>Disabled</MenuItem>
      {submenuTrigger('Submenu', undefined, 'Submenu')}
      <MenuDivider />
      <MenuGroup>
        <MenuGroupHeader>Checkbox and radio</MenuGroupHeader>
        <MenuItemCheckbox name="check" value="on">
          Checked
        </MenuItemCheckbox>
        <MenuItemRadio name="radio" value="on">
          Selected
        </MenuItemRadio>
      </MenuGroup>
      <MenuGroup>
        <MenuGroupHeader>Switch</MenuGroupHeader>
        <MenuItemSwitch name="switch" value="off">
          Off
        </MenuItemSwitch>
        <MenuItemSwitch name="switch" value="on" icon={icon} secondaryContent="Home">
          On
        </MenuItemSwitch>
        <MenuItemSwitch name="switch" value="sub" subText="Description">
          Sub text
        </MenuItemSwitch>
        <MenuItemSwitch name="switch" value="disabled" disabled>
          Disabled
        </MenuItemSwitch>
        <MenuItemSwitch name="switch" value="disabled-on" disabled>
          Disabled, on
        </MenuItemSwitch>
      </MenuGroup>
      <MenuGroup>
        <MenuGroupHeader>Split group</MenuGroupHeader>
        <MenuSplitGroup>
          <MenuItem>Open</MenuItem>
          {submenuTrigger('Open with')}
        </MenuSplitGroup>
        <MenuSplitGroup>
          <MenuItem icon={icon} subText="Description">
            Sub text
          </MenuItem>
          {submenuTrigger('Sub text with')}
        </MenuSplitGroup>
      </MenuGroup>
    </MenuList>
  );
}
