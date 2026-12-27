import {
  AppItemStatic,
  Hamburger,
  NavCategory,
  NavCategoryItem,
  NavDivider,
  NavDrawer,
  NavDrawerBody,
  NavDrawerFooter,
  NavDrawerHeader,
  NavItem,
  NavSectionHeader,
  NavSubItem,
  NavSubItemGroup,
} from '@fluentui/react-components';

export interface ReactNavPlaygroundProps {
  density: 'medium' | 'small';
  multiple: boolean;
  open: boolean;
}

export function ReactNavPlayground({ density, multiple, open }: ReactNavPlaygroundProps) {
  return (
    <div
      style={{
        display: 'flex',
        minHeight: '340px',
        border: '1px solid var(--colorNeutralStroke2)',
      }}
    >
      <NavDrawer
        open={open}
        type="inline"
        density={density}
        multiple={multiple}
        defaultSelectedValue="1"
        defaultOpenCategories={['reports']}
      >
        <NavDrawerHeader>
          <Hamburger aria-label="Navigation" />
        </NavDrawerHeader>
        <NavDrawerBody>
          <AppItemStatic icon={<span>❖</span>}>Contoso Portal</AppItemStatic>
          <NavItem value="1" icon={<span>⌂</span>}>
            Dashboard
          </NavItem>
          <NavSectionHeader>Analytics</NavSectionHeader>
          <NavCategory value="reports">
            <NavCategoryItem icon={<span>▤</span>}>Reports</NavCategoryItem>
            <NavSubItemGroup>
              <NavSubItem value="2">Sales</NavSubItem>
              <NavSubItem value="3">Usage</NavSubItem>
            </NavSubItemGroup>
          </NavCategory>
          <NavCategory value="settings">
            <NavCategoryItem icon={<span>⚙</span>}>Settings</NavCategoryItem>
            <NavSubItemGroup>
              <NavSubItem value="4">Profile</NavSubItem>
            </NavSubItemGroup>
          </NavCategory>
          <NavDivider />
        </NavDrawerBody>
        <NavDrawerFooter>
          <NavItem value="5" icon={<span>?</span>}>
            Help
          </NavItem>
        </NavDrawerFooter>
      </NavDrawer>
    </div>
  );
}

export function ReactNavMatrix() {
  return (
    <div className="sb-stack">
      <div className="sb-section">
        <span className="sb-section-label">Medium vs Small Density</span>
        <div style={{ display: 'flex', gap: '16px' }}>
          <NavDrawer open type="inline" density="medium" defaultSelectedValue="1">
            <NavDrawerBody>
              <NavItem value="1">Medium Item 1</NavItem>
              <NavItem value="2">Medium Item 2</NavItem>
            </NavDrawerBody>
          </NavDrawer>
          <NavDrawer open type="inline" density="small" defaultSelectedValue="1">
            <NavDrawerBody>
              <NavItem value="1">Small Item 1</NavItem>
              <NavItem value="2">Small Item 2</NavItem>
            </NavDrawerBody>
          </NavDrawer>
        </div>
      </div>
    </div>
  );
}
