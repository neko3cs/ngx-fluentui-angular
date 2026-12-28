# Navigation, Actions, Menus, and Data

## Entry Point Reference

| Entry point | Classes / Types | Selectors | Notes |
| --- | --- | --- | --- |
| `/button` | `FuiButton`, `FuiButtonIcon`, `FuiCompoundButton`, `FuiButtonSecondaryContent`, `FuiToggleButton`, `FuiMenuButton`, `FuiMenuButtonIcon`, `FuiSplitButton`, `FuiButtonAppearance`, `FuiButtonSize`, `FuiButtonShape`, `FuiButtonIconPosition` | `button[fuiButton]`, `a[fuiButton]`, `[fuiButtonIcon]`, `button[fuiCompoundButton]`, `a[fuiCompoundButton]`, `[fuiButtonSecondaryContent]`, `button[fuiToggleButton]`, `button[fuiMenuButton]`, `[fuiMenuButtonIcon]`, `fui-split-button` | `FuiSplitButton` propagates `appearance`, `size`, `shape`, `disabled`, and `disabledFocusable` to both child buttons; set `iconOnly` explicitly for icon-only buttons |
| `/link` | `FuiLink`, `FuiLinkAppearance` | `a[fuiLink]`, `button[fuiLink]` | Supports `appearance` (`'default' \| 'subtle'`), `inline`, `disabled`, `disabledFocusable` |
| `/breadcrumb` | `FuiBreadcrumb`, `FuiBreadcrumbItem`, `FuiBreadcrumbButton`, `FuiBreadcrumbDivider`, `FuiBreadcrumbSize`, `FuiBreadcrumbFocusMode` | `fui-breadcrumb`, `li[fuiBreadcrumbItem]`, `button[fuiBreadcrumbButton]`, `a[fuiBreadcrumbButton]`, `li[fuiBreadcrumbDivider]` | Mark current item with `current` on `fuiBreadcrumbButton` |
| `/tabs` | `FuiTabList`, `FuiTab`, `FuiTabIcon`, `FuiTabListAppearance`, `FuiTabListSize` | `fui-tab-list`, `button[fuiTab]`, `[fuiTabIcon]` | **`value` is required on `button[fuiTab]`**; supports `[(selectedValue)]`, `vertical`, `selectTabOnFocus`, `appearance` (`'transparent' \| 'subtle' \| 'subtle-circular' \| 'filled-circular'`) |
| `/menu` | `FuiMenu`, `FuiMenuTrigger`, `FuiMenuPopover`, `FuiMenuList`, `FuiMenuItem`, `FuiMenuItemCheckbox`, `FuiMenuItemRadio`, `FuiMenuItemSwitch`, `FuiMenuItemIcon`, `FuiMenuItemSecondaryContent`, `FuiMenuDivider`, `FuiMenuGroup`, `FuiMenuGroupHeader`, `FuiMenuSplitGroup`, `FuiCheckedValues` | `fui-menu`, `[fuiMenuTrigger]`, `ng-template[fuiMenuPopover]`, `fui-menu-list`, `fui-menu-item`, `a[fuiMenuItem]`, `fui-menu-item-checkbox`, `fui-menu-item-radio`, `fui-menu-item-switch`, `[fuiMenuItemIcon]`, `[fuiMenuItemSecondaryContent]`, `fui-menu-divider`, `fui-menu-group`, `fui-menu-group-header`, `fui-menu-split-group` | **`name` and `value` are required** on `fui-menu-item-checkbox`, `fui-menu-item-radio`, `fui-menu-item-switch`. Nest `<fui-menu>` inside `<fui-menu-list>` for submenus; `safeZone` is set per submenu; supports `[(checkedValues)]`, `inline`, `openOnHover`, `openOnContext` |
| `/nav` | `FuiNav`, `FuiNavDrawer`, `FuiNavDrawerHeader`, `FuiNavDrawerBody`, `FuiNavDrawerFooter`, `FuiNavItem`, `FuiNavCategory`, `FuiNavCategoryItem`, `FuiNavSubItemGroup`, `FuiNavSubItem`, `FuiNavSectionHeader`, `FuiNavDivider`, `FuiSplitNavItem`, `FuiAppItem`, `FuiAppItemStatic`, `FuiHamburger` | `fui-nav`, `nav[fuiNav]`, `fui-nav-drawer`, `fui-nav-drawer-header`, `fui-nav-drawer-body`, `fui-nav-drawer-footer`, `button[fuiNavItem]`, `a[fuiNavItem]`, `fui-nav-category`, `button[fuiNavCategoryItem]`, `fui-nav-sub-item-group`, `button[fuiNavSubItem]`, `a[fuiNavSubItem]`, `fui-nav-section-header`, `fui-nav-divider`, `fui-split-nav-item`, `button[fuiAppItem]`, `a[fuiAppItem]`, `fui-app-item-static`, `button[fuiHamburger]`, attribute slot `[fuiNavIcon]` | Built on `/drawer`; **`fui-nav-drawer` starts closed by default** (bind `[(open)]`); **`value` is required** on `fuiNavItem`, `fuiNavCategory`, `fuiNavSubItem`; `a[fuiNavItem]` / `a[fuiNavSubItem]` work with `routerLink` |
| `/toolbar` | `FuiToolbar`, `FuiToolbarButton`, `FuiToolbarToggleButton`, `FuiToolbarRadioButton`, `FuiToolbarRadioGroup`, `FuiToolbarGroup`, `FuiToolbarDivider` | `fui-toolbar`, `button[fuiToolbarButton]`, `a[fuiToolbarButton]`, `button[fuiToolbarToggleButton]`, `button[fuiToolbarRadioButton]`, `fui-toolbar-radio-group`, `fui-toolbar-group`, `fui-toolbar-divider` | **`name` and `value` are required** on `fuiToolbarToggleButton` and `fuiToolbarRadioButton`; roving focus + `disabledFocusable` |
| `/overflow` | `FuiOverflow`, `FuiOverflowItem`, `FuiOverflowDivider`, `FuiOverflowMenu`, `injectFuiOverflow` | `[fuiOverflow]`, `[fuiOverflowItem]`, `[fuiOverflowDivider]`, `[fuiOverflowMenu]` | Use `#ov="fuiOverflow"` + `[fuiOverflowMenu]` + `ov.isItemVisible(id)` to render overflowed items in a `<fui-menu>` |
| `/table` | `FuiTable`, `FuiTableHeader`, `FuiTableBody`, `FuiTableRow`, `FuiTableHeaderCell`, `FuiTableCell`, `FuiTableCellLayout`, `FuiTableCellActions`, `FuiTableSelectionCell`, `FuiTableResizeHandle`, `FuiDataGrid`, `FuiDataGridHeader`, `FuiDataGridHeaderCell`, `FuiDataGridBody`, `FuiDataGridRow`, `FuiDataGridCell`, `FuiDataGridSelectionCell`, `FuiTableColumnDefinition`, `FuiTableSortState` | Native table: `table[fuiTable]`, `thead[fuiTableHeader]`, `tbody[fuiTableBody]`, `tr[fuiTableRow]`, `th[fuiTableHeaderCell]`, `td[fuiTableCell]`, `th[fuiTableSelectionCell]`, `td[fuiTableSelectionCell]` (and element forms `fui-table`, `fui-table-*`). DataGrid: `fui-data-grid`, `fui-data-grid-*`, `fui-table-resize-handle`. Attribute slots: `[fuiTableCellMedia]`, `[fuiTableCellDescription]` | **Critical DataGrid rules**: iterate `grid.sortedItems()` (not raw array); pass `[getRowId]` matching `[rowId]` (otherwise select-all produces `'0'..'n'`); annotate `sortState` with `FuiTableSortState`; on native `th[fuiTableHeaderCell]`, use `[sortable]="true"` |
| `/tree` | `FuiTree`, `FuiFlatTree`, `FuiTreeItem`, `FuiFlatTreeItem`, `FuiTreeItemLayout`, `FuiTreeItemPersonaLayout`, `createFuiHeadlessFlatTree` | `fui-tree`, `fui-flat-tree`, `fui-tree-item`, `fui-flat-tree-item`, `fui-tree-item-layout`, `fui-tree-item-persona-layout`, attribute slots `[fuiTreeItemMedia]`, `[fuiTreeItemIconBefore]`, `[fuiTreeItemIconAfter]` | **`value` is required** on `fui-tree-item` / `fui-flat-tree-item`; **`itemType="branch"` is required** for expandable nodes |
| `/list` | `FuiList`, `FuiListItem`, `calculateFuiListRole`, `calculateFuiListItemRole` | `ul[fuiList]`, `fui-list`, `li[fuiListItem]`, `fui-list-item` | Auto-switches ARIA role (`list` / `listbox` / `grid`) and keyboard navigation based on selection and `navigationMode` (`'items' \| 'composite'`) |

## Key Usage Patterns

### DataGrid (Sorting, Selection, Resizable Columns)

```ts
interface FileItem {
  id: string;
  file: string;
  author: string;
}

protected readonly items: FileItem[] = [
  { id: 'f1', file: 'Spec.docx', author: 'Alice' },
  { id: 'f2', file: 'Budget.xlsx', author: 'Bob' },
];
protected readonly columns: readonly FuiTableColumnDefinition<FileItem>[] = [
  { columnId: 'file', compare: (a, b) => a.file.localeCompare(b.file) },
  { columnId: 'author', compare: (a, b) => a.author.localeCompare(b.author) },
];
protected readonly getRowId = (item: FileItem) => item.id;
protected readonly sortState = signal<FuiTableSortState>({
  sortColumn: undefined,
  sortDirection: 'ascending',
});
protected readonly selectedItems = signal<readonly string[]>([]);
```

```html
<fui-data-grid
  #grid="fuiDataGrid"
  [items]="items"
  [columns]="columns"
  [getRowId]="getRowId"
  sortable
  [(sortState)]="sortState"
  selectionMode="multiselect"
  [(selectedItems)]="selectedItems"
  resizableColumns
>
  <fui-data-grid-header>
    <fui-data-grid-row>
      <fui-data-grid-selection-cell />
      <fui-data-grid-header-cell columnId="file">File</fui-data-grid-header-cell>
      <fui-data-grid-header-cell columnId="author">Author</fui-data-grid-header-cell>
    </fui-data-grid-row>
  </fui-data-grid-header>
  <fui-data-grid-body>
    @for (item of grid.sortedItems(); track item.id) {
      <fui-data-grid-row [rowId]="item.id">
        <fui-data-grid-selection-cell />
        <fui-data-grid-cell columnId="file">{{ item.file }}</fui-data-grid-cell>
        <fui-data-grid-cell columnId="author">{{ item.author }}</fui-data-grid-cell>
      </fui-data-grid-row>
    }
  </fui-data-grid-body>
</fui-data-grid>
```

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

### Tabs with Tabpanel

```html
<fui-tab-list aria-label="Sections" [(selectedValue)]="tab">
  <button fuiTab value="overview" id="tab-overview" aria-controls="panel">Overview</button>
  <button fuiTab value="settings" id="tab-settings" aria-controls="panel">Settings</button>
</fui-tab-list>
<div id="panel" role="tabpanel" tabindex="0" [attr.aria-labelledby]="'tab-' + tab()">
  Active tab: {{ tab() }}
</div>
```

### NavDrawer App Shell

```html
<div style="display: flex; min-height: 400px;">
  <fui-nav-drawer type="inline" [(open)]="navOpen" [(selectedValue)]="activeNav">
    <fui-nav-drawer-header>
      <button fuiHamburger type="button" aria-label="Toggle nav" (click)="navOpen.set(false)"></button>
    </fui-nav-drawer-header>
    <fui-nav-drawer-body>
      <button fuiNavItem type="button" value="home">Home</button>
      <button fuiNavItem type="button" value="reports">Reports</button>
    </fui-nav-drawer-body>
  </fui-nav-drawer>
  <main style="flex: 1; padding: 16px;">
    @if (!navOpen()) {
      <button fuiHamburger type="button" aria-label="Open nav" (click)="navOpen.set(true)"></button>
    }
    Page: {{ activeNav() }}
  </main>
</div>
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
