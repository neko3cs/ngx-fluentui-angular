# Navigation, Actions, Menus, and Data

## Entry Point Reference

| Entry point | Classes / Types | Selectors | Notes |
| --- | --- | --- | --- |
| `/button` | `FuiButton`, `FuiButtonIcon`, `FuiCompoundButton`, `FuiButtonSecondaryContent`, `FuiToggleButton`, `FuiMenuButton`, `FuiMenuButtonIcon`, `FuiSplitButton`, `FuiButtonAppearance`, `FuiButtonSize`, `FuiButtonShape`, `FuiButtonIconPosition` | `button[fuiButton]`, `a[fuiButton]`, `[fuiButtonIcon]`, `button[fuiCompoundButton]`, `a[fuiCompoundButton]`, `[fuiButtonSecondaryContent]`, `button[fuiToggleButton]`, `button[fuiMenuButton]`, `[fuiMenuButtonIcon]`, `fui-split-button` | `FuiSplitButton` propagates `appearance`, `size`, `shape`, `disabled`, and `disabledFocusable` to both child buttons; set `iconOnly` explicitly for icon-only buttons |
| `/link` | `FuiLink`, `FuiLinkAppearance` | `a[fuiLink]`, `button[fuiLink]` | Supports `appearance` (`'default' \| 'subtle'`), `inline`, `disabled`, `disabledFocusable` |
| `/breadcrumb` | `FuiBreadcrumb`, `FuiBreadcrumbItem`, `FuiBreadcrumbButton`, `FuiBreadcrumbDivider`, `FuiBreadcrumbSize`, `FuiBreadcrumbFocusMode` | `fui-breadcrumb`, `li[fuiBreadcrumbItem]`, `button[fuiBreadcrumbButton]`, `a[fuiBreadcrumbButton]`, `li[fuiBreadcrumbDivider]` | Mark current item with `current` on `fuiBreadcrumbButton` |
| `/tabs` | `FuiTabList`, `FuiTab`, `FuiTabIcon`, `FuiTabListAppearance`, `FuiTabListSize` | `fui-tab-list`, `button[fuiTab]`, `[fuiTabIcon]` | `[(selectedValue)]`, `vertical`, `selectTabOnFocus`, `appearance` (`'transparent' \| 'subtle' \| 'subtle-circular' \| 'filled-circular'`) |
| `/menu` | `FuiMenu`, `FuiMenuTrigger`, `FuiMenuPopover`, `FuiMenuList`, `FuiMenuItem`, `FuiMenuItemCheckbox`, `FuiMenuItemRadio`, `FuiMenuItemSwitch`, `FuiMenuItemIcon`, `FuiMenuItemSecondaryContent`, `FuiMenuDivider`, `FuiMenuGroup`, `FuiMenuGroupHeader`, `FuiMenuSplitGroup`, `FuiCheckedValues` | `fui-menu`, `[fuiMenuTrigger]`, `ng-template[fuiMenuPopover]`, `fui-menu-list`, `fui-menu-item`, `a[fuiMenuItem]`, `fui-menu-item-checkbox`, `fui-menu-item-radio`, `fui-menu-item-switch`, `fui-menu-divider`, `fui-menu-group`, `fui-menu-group-header`, `fui-menu-split-group` | Nest `<fui-menu>` inside `<fui-menu-list>` for submenus; `safeZone` is set per submenu; supports `[(checkedValues)]`, `inline`, `openOnHover`, `openOnContext` |
| `/nav` | `FuiNav`, `FuiNavDrawer`, `FuiNavDrawerHeader`, `FuiNavDrawerBody`, `FuiNavDrawerFooter`, `FuiNavItem`, `FuiNavCategory`, `FuiNavCategoryItem`, `FuiNavSubItemGroup`, `FuiNavSubItem`, `FuiNavSectionHeader`, `FuiNavDivider`, `FuiSplitNavItem`, `FuiAppItem`, `FuiAppItemStatic`, `FuiHamburger` | `fui-nav`, `nav[fuiNav]`, `fui-nav-drawer`, `button[fuiNavItem]`, `a[fuiNavItem]`, `fui-nav-category`, `button[fuiNavCategoryItem]`, `fui-nav-sub-item-group`, `button[fuiNavSubItem]`, `a[fuiNavSubItem]`, `fui-split-nav-item`, `button[fuiHamburger]` | Built on `/drawer`; `a[fuiNavItem]` / `a[fuiNavSubItem]` work with Angular `routerLink` |
| `/toolbar` | `FuiToolbar`, `FuiToolbarButton`, `FuiToolbarToggleButton`, `FuiToolbarRadioButton`, `FuiToolbarRadioGroup`, `FuiToolbarGroup`, `FuiToolbarDivider` | `fui-toolbar`, `button[fuiToolbarButton]`, `a[fuiToolbarButton]`, `button[fuiToolbarToggleButton]`, `button[fuiToolbarRadioButton]`, `fui-toolbar-radio-group`, `fui-toolbar-group`, `fui-toolbar-divider` | Roving focus + `disabledFocusable` support |
| `/overflow` | `FuiOverflow`, `FuiOverflowItem`, `FuiOverflowDivider`, `FuiOverflowMenu`, `injectFuiOverflow` | `[fuiOverflow]`, `[fuiOverflowItem]`, `[fuiOverflowDivider]`, `[fuiOverflowMenu]` | Use `#ov="fuiOverflow"` + `[fuiOverflowMenu]` + `ov.isItemVisible(id)` to render overflowed items in a `<fui-menu>` |
| `/table` | `FuiTable`, `FuiTableHeader`, `FuiTableBody`, `FuiTableRow`, `FuiTableHeaderCell`, `FuiTableCell`, `FuiTableCellLayout`, `FuiTableCellActions`, `FuiTableSelectionCell`, `FuiTableResizeHandle`, `FuiDataGrid`, `FuiDataGridHeader`, `FuiDataGridHeaderCell`, `FuiDataGridBody`, `FuiDataGridRow`, `FuiDataGridCell`, `FuiDataGridSelectionCell` | `table[fuiTable]`, `fui-table`, `fui-data-grid`, `fui-data-grid-header`, `fui-data-grid-header-cell`, `fui-data-grid-body`, `fui-data-grid-row`, `fui-data-grid-cell`, `fui-data-grid-selection-cell`, `fui-table-resize-handle` | Signals-based sorting (`[(sortState)]`), single/multiselect (`[(selectedItems)]`), `resizableColumns` (`(columnResize)`), 2D keyboard navigation |
| `/tree` | `FuiTree`, `FuiFlatTree`, `FuiTreeItem`, `FuiFlatTreeItem`, `FuiTreeItemLayout`, `FuiTreeItemPersonaLayout`, `createFuiHeadlessFlatTree` | `fui-tree`, `fui-flat-tree`, `fui-tree-item`, `fui-flat-tree-item`, `fui-tree-item-layout`, `fui-tree-item-persona-layout` | Use `<fui-tree [(openItems)]="...">` for nested trees, or `createFuiHeadlessFlatTree()` with `<fui-flat-tree>` for flat data |
| `/list` | `FuiList`, `FuiListItem`, `calculateFuiListRole`, `calculateFuiListItemRole` | `ul[fuiList]`, `fui-list`, `li[fuiListItem]`, `fui-list-item` | Auto-switches ARIA role (`list` / `listbox` / `grid`) and keyboard navigation based on selection and `navigationMode` (`'items' \| 'composite'`) |

## Key Usage Patterns

### SplitButton + Menu

```html
<fui-menu positioning="below-end">
  <fui-split-button appearance="primary" [disabled]="saving()">
    <button fuiButton type="button" (click)="save()">Save</button>
    <button fuiMenuButton type="button" iconOnly fuiMenuTrigger></button>
  </fui-split-button>
  <ng-template fuiMenuPopover>
    <fui-menu-list>
      <fui-menu-item (click)="saveAsDraft()">Save as draft</fui-menu-item>
      <fui-menu-item (click)="saveAndClose()">Save and close</fui-menu-item>
    </fui-menu-list>
  </ng-template>
</fui-menu>
```

### Headless FlatTree

```ts
protected readonly flatTree = createFuiHeadlessFlatTree(items, {
  defaultOpenItems: ['root'],
  selectionMode: 'multiselect',
});
```

```html
<fui-flat-tree
  selectionMode="multiselect"
  [openItems]="flatTree.openItems()"
  [checkedItems]="flatTree.checkedItems()"
  (openChange)="flatTree.setOpen($event.value, $event.open)"
  (checkedChange)="flatTree.toggleChecked($event.value)"
>
  @for (item of flatTree.visibleItems(); track item.value) {
    <fui-flat-tree-item
      [value]="item.value"
      [parentValue]="item.parentValue"
      [itemType]="item.itemType"
      [level]="item.level"
      [setSize]="item.setSize"
      [posInSet]="item.posInSet"
    >
      <fui-tree-item-layout>{{ item.data.label }}</fui-tree-item-layout>
    </fui-flat-tree-item>
  }
</fui-flat-tree>
```
