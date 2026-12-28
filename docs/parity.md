# Component Parity Matrix

`@fluentui/react-components` v9（基準バージョン: **`v9.75.3`**）と `@neko3cs/ngx-fluentui-angular` のコンポーネント対応表です。安定版 UI パッケージ 48 種と、主要な compat パッケージを対象とします。

コンポーネントを追加・拡張する PR では、この表も更新してください。

## ステータスの定義

| ステータス | 意味 |
| :--- | :--- |
| Implemented | 主要なコンポーネントと機能を実装済み。細かな差分は備考に記載 |
| Partial | 一部のサブコンポーネントまたは主要機能が未対応 |
| Planned (Phase 3) | `v0.5.0` 以降で実装予定 |
| Out of Scope | 実装しない |

`v0.1.1` の UI は `/theme`・`/button`（`FuiButton`）・`/field`・`/input`・`/checkbox`・`/dropdown`（単一選択）です。`v0.2.0`・`v0.3.0`・`v0.4.0` で段階的に拡張し、`v0.4.0` で安定版 UI パッケージ 48 種すべてを実装しました（[v0.4.0 の変更点](#v040-の変更点)）。

パッケージ名の `@fluentui/`、エントリーポイントの `@neko3cs/ngx-fluentui-angular` は省略しています。

## ボタン・リンク

| React v9 パッケージ | 主要コンポーネント | エントリーポイント | クラス / セレクタ | ステータス | Signal Forms | 備考 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `react-button` | `Button`, `CompoundButton`, `ToggleButton`, `MenuButton`, `SplitButton` | `/button` | `FuiButton` `[fuiButton]`<br>`FuiCompoundButton` `[fuiCompoundButton]`<br>`FuiToggleButton` `[fuiToggleButton]`<br>`FuiMenuButton` `button[fuiMenuButton]`<br>`FuiSplitButton` `fui-split-button` | Implemented | — | |
| `react-link` | `Link` | `/link` | `FuiLink` `[fuiLink]` | Implemented | — | |

## フォーム

| React v9 パッケージ | 主要コンポーネント | エントリーポイント | クラス / セレクタ | ステータス | Signal Forms | 備考 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `react-field` | `Field` | `/field` | `FuiField` `fui-field` | Implemented | 状態を表示 | |
| `react-label` | `Label` | `/label` | `FuiLabel` `label[fuiLabel]` | Implemented | — | |
| `react-input` | `Input` | `/input` | `FuiInput` `fui-input` | Implemented | `FormValueControl<string>` | |
| `react-textarea` | `Textarea` | `/textarea` | `FuiTextarea` `fui-textarea` | Implemented | `FormValueControl<string>` | 非推奨の `filled-*-shadow` は対象外 |
| `react-checkbox` | `Checkbox` | `/checkbox` | `FuiCheckbox` `fui-checkbox` | Implemented | `FormCheckboxControl` | |
| `react-switch` | `Switch` | `/switch` | `FuiSwitch` `fui-switch` | Implemented | `FormCheckboxControl` | |
| `react-radio` | `RadioGroup`, `Radio` | `/radio` | `FuiRadioGroup` `fui-radio-group`<br>`FuiRadio` `fui-radio` | Implemented | `FormValueControl<string>` | |
| `react-slider` | `Slider` | `/slider` | `FuiSlider` `fui-slider` | Implemented | `FormValueControl<number>` | |
| `react-spinbutton` | `SpinButton` | `/spinbutton` | `FuiSpinButton` `fui-spin-button` | Implemented | `FormValueControl<number \| null>` | |
| `react-select` | `Select` | `/select` | `FuiSelect` `fui-select` | Implemented | `FormValueControl<string>` | |
| `react-combobox` | `Dropdown`, `Combobox`, `Option`, `OptionGroup`, `Listbox` | `/dropdown`<br>`/combobox` | `FuiDropdown` `fui-dropdown`<br>`FuiCombobox` `fui-combobox`<br>`FuiOption` `fui-option`<br>`FuiOptionGroup` `fui-option-group`<br>`FuiListbox` `fui-listbox` | Implemented | `FormValueControl<string>`<br>（`multiselect` は `string[]`） | `clearable` は `multiselect` でも使える（v9 は非対応）。`inlinePopup` は Popover API のあるブラウザーで有効。`Listbox` は v9 と同じく無効な選択肢にも移動する。Dropdown / Combobox の単一選択では Tab で確定。Dropdown は文字キーで前方一致検索し、同じ文字の連打で次の候補へ移る |
| `react-search` | `SearchBox` | `/search` | `FuiSearchBox` `fui-search-box` | Implemented | `FormValueControl<string>` | `Escape` キーでも消去できる |
| `react-infolabel` | `InfoLabel`, `InfoButton` | `/infolabel` | `FuiInfoLabel` `fui-info-label`<br>`FuiInfoButton` `fui-info-button` | Implemented | — | リッチコンテンツは `ng-template[fuiInfoContent]` で指定 |
| `react-rating` | `Rating`, `RatingDisplay`, `RatingItem` | `/rating` | `FuiRating` `fui-rating`<br>`FuiRatingDisplay` `fui-rating-display`<br>`FuiRatingItem` `fui-rating-item` | Implemented | `FormValueControl<number>` | アイコン差し替えは `ng-template[fuiRatingIconFilled]` / `ng-template[fuiRatingIconOutline]` で指定 |
| `react-color-picker` | `ColorPicker`, `ColorArea`, `ColorSlider`, `AlphaSlider` | `/color-picker` | `FuiColorPicker` `fui-color-picker`<br>`FuiColorArea` `fui-color-area`<br>`FuiColorSlider` `fui-color-slider`<br>`FuiAlphaSlider` `fui-alpha-slider` | Implemented | `FormValueControl<FuiHsvColor>` | `AlphaSlider` のチェッカーボード背景は外部画像を使わず CSS グラデーションで描画 |
| `react-swatch-picker` | `SwatchPicker`, `SwatchPickerRow`, `ColorSwatch`, `ImageSwatch`, `EmptySwatch` | `/swatch-picker` | `FuiSwatchPicker` `fui-swatch-picker`<br>`FuiSwatchPickerRow` `fui-swatch-picker-row`<br>`FuiColorSwatch` `button[fuiColorSwatch]`<br>`FuiImageSwatch` `button[fuiImageSwatch]`<br>`FuiEmptySwatch` `button[fuiEmptySwatch]` | Implemented | `FormValueControl<string>` | |
| `react-tag-picker` | `TagPicker`, `TagPickerControl`, `TagPickerGroup`, `TagPickerInput`, `TagPickerButton`, `TagPickerList`, `TagPickerOption`, `TagPickerOptionGroup` | `/tag-picker` | `FuiTagPicker` `fui-tag-picker`<br>`FuiTagPickerControl` `fui-tag-picker-control`<br>`FuiTagPickerGroup` `fui-tag-picker-group`<br>`FuiTagPickerInput` `input[fuiTagPickerInput]`<br>`FuiTagPickerButton` `button[fuiTagPickerButton]`<br>`FuiTagPickerList` `fui-tag-picker-list`<br>`FuiTagPickerOption` `fui-tag-picker-option`<br>`FuiTagPickerOptionGroup` `fui-tag-picker-option-group` | Implemented | `FormValueControl<readonly string[]>` | |

## 表示・サーフェス・ローディング

| React v9 パッケージ | 主要コンポーネント | エントリーポイント | クラス / セレクタ | ステータス | 備考 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `react-text` | `Text`, `Caption1`, `Body1`, `Title1` 等 | `/text` | `FuiText` `[fuiText]` | Implemented | 派生コンポーネントは `preset` 入力で指定 |
| `react-divider` | `Divider` | `/divider` | `FuiDivider` `fui-divider` | Implemented | |
| `react-badge` | `Badge`, `CounterBadge`, `PresenceBadge` | `/badge` | `FuiBadge` `fui-badge`<br>`FuiCounterBadge` `fui-counter-badge`<br>`FuiPresenceBadge` `fui-presence-badge` | Implemented | |
| `react-avatar` | `Avatar`, `AvatarGroup`, `AvatarGroupItem`, `AvatarGroupPopover` | `/avatar` | `FuiAvatar` `fui-avatar`<br>`FuiAvatarGroup` `fui-avatar-group`<br>`FuiAvatarGroupItem` `fui-avatar-group-item`<br>`FuiAvatarGroupPopover` `fui-avatar-group-popover` | Implemented | — |
| `react-persona` | `Persona` | `/persona` | `FuiPersona` `fui-persona` | Implemented | |
| `react-image` | `Image` | `/image` | `FuiImage` `img[fuiImage]` | Implemented | |
| `react-card` | `Card`, `CardHeader`, `CardPreview`, `CardFooter` | `/card` | `FuiCard` `fui-card`<br>`FuiCardHeader` `fui-card-header`<br>`FuiCardPreview` `fui-card-preview`<br>`FuiCardFooter` `fui-card-footer` | Implemented | `floatingAction` は `[fuiCardFloatingAction]` |
| `react-spinner` | `Spinner` | `/spinner` | `FuiSpinner` `fui-spinner` | Implemented | |
| `react-progress` | `ProgressBar` | `/progress` | `FuiProgressBar` `fui-progress-bar` | Implemented | |
| `react-skeleton` | `Skeleton`, `SkeletonItem` | `/skeleton` | `FuiSkeleton` `fui-skeleton`<br>`FuiSkeletonItem` `fui-skeleton-item` | Implemented | |
| `react-tags` | `Tag`, `TagGroup`, `InteractionTag`, `InteractionTagPrimary`, `InteractionTagSecondary` | `/tags` | `FuiTag` `fui-tag`<br>`FuiTagGroup` `fui-tag-group`<br>`FuiInteractionTag` `fui-interaction-tag`<br>`FuiInteractionTagPrimary` `button[fuiInteractionTagPrimary]`<br>`FuiInteractionTagSecondary` `button[fuiInteractionTagSecondary]` | Implemented | |
| `react-accordion` | `Accordion`, `AccordionItem`, `AccordionHeader`, `AccordionPanel` | `/accordion` | `FuiAccordion` `fui-accordion`<br>`FuiAccordionItem` `fui-accordion-item`<br>`FuiAccordionHeader` `fui-accordion-header`<br>`FuiAccordionPanel` `fui-accordion-panel` | Implemented | |
| `react-carousel` | `Carousel`, `CarouselViewport`, `CarouselSlider`, `CarouselCard`, `CarouselNav`, `CarouselNavContainer`, `CarouselNavButton`, `CarouselNavImageButton`, `CarouselButton`, `CarouselAutoplayButton` | `/carousel` | `FuiCarousel` `fui-carousel`<br>`FuiCarouselViewport` `fui-carousel-viewport`<br>`FuiCarouselSlider` `fui-carousel-slider`<br>`FuiCarouselCard` `fui-carousel-card`<br>`FuiCarouselNavContainer` `fui-carousel-nav-container`<br>`FuiCarouselNav` `fui-carousel-nav`<br>`FuiCarouselNavButton` `button[fuiCarouselNavButton]`<br>`FuiCarouselNavImageButton` `button[fuiCarouselNavImageButton]`<br>`FuiCarouselButton` `button[fuiCarouselButton]`<br>`FuiCarouselAutoplayButton` `button[fuiCarouselAutoplayButton]` | Implemented | 外部カルーセルライブラリ非依存の Angular ネイティブ実装 |

## 通知・オーバーレイ

| React v9 パッケージ | 主要コンポーネント | エントリーポイント | クラス / セレクタ | ステータス | 備考 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `react-message-bar` | `MessageBar`, `MessageBarTitle`, `MessageBarBody`, `MessageBarActions`, `MessageBarGroup` | `/message-bar` | `FuiMessageBar` `fui-message-bar`<br>`FuiMessageBarTitle` `fui-message-bar-title`<br>`FuiMessageBarBody` `fui-message-bar-body`<br>`FuiMessageBarActions` `fui-message-bar-actions`<br>`FuiMessageBarGroup` `fui-message-bar-group` | Implemented | |
| `react-toast` | `Toaster`, `Toast`, `ToastTitle`, `ToastBody`, `ToastFooter`, `ToastTrigger` | `/toast` | `FuiToastService`<br>`FuiToaster` `fui-toaster`<br>`FuiToast` `fui-toast`<br>`FuiToastTitle` `fui-toast-title`<br>`FuiToastBody` `fui-toast-body`<br>`FuiToastFooter` `fui-toast-footer`<br>`FuiToastTrigger` `[fuiToastTrigger]` | Implemented | `useToastController` は `FuiToastService` に対応。`inline` は最も近い `position` 指定の祖先を基準に配置する |
| `react-tooltip` | `Tooltip` | `/tooltip` | `FuiTooltip` `[fuiTooltip]` | Implemented | 入力名には `fuiTooltip` を付ける（例: `fuiTooltipRelationship`、`fuiTooltipVisible`） |
| `react-popover` | `Popover`, `PopoverTrigger`, `PopoverSurface` | `/popover` | `FuiPopover` `fui-popover`<br>`FuiPopoverTrigger` `[fuiPopoverTrigger]`<br>`FuiPopoverSurface` `ng-template[fuiPopoverSurface]` | Implemented | `coverTarget` は `positioning` とは別の入力。`inline` は Popover API のあるブラウザーで有効。trapFocus なしでは、最後の要素から Tab で抜けると閉じる。ホバーで開くときはフォーカスを移さず、中から開いた overlay がある間は閉じない |
| `react-dialog` | `Dialog`, `DialogTrigger`, `DialogSurface`, `DialogBody`, `DialogTitle`, `DialogContent`, `DialogActions` | `/dialog` | `FuiDialog` `fui-dialog`<br>`FuiDialogTrigger` `[fuiDialogTrigger]`<br>`FuiDialogSurface` `ng-template[fuiDialogSurface]`<br>`FuiDialogBody` `fui-dialog-body`<br>`FuiDialogTitle` `fui-dialog-title`<br>`FuiDialogContent` `fui-dialog-content`<br>`FuiDialogActions` `fui-dialog-actions` | Implemented | `onOpenChange` での取り消しは `beforeOpenChange` の `preventDefault()` で行う |
| `react-drawer` | `Drawer`, `OverlayDrawer`, `InlineDrawer`, `DrawerHeader`, `DrawerHeaderNavigation`, `DrawerHeaderTitle`, `DrawerBody`, `DrawerFooter` | `/drawer` | `FuiDrawer` `fui-drawer`<br>`FuiOverlayDrawer` `fui-overlay-drawer`<br>`FuiInlineDrawer` `fui-inline-drawer`<br>`FuiDrawerContent` `ng-template[fuiDrawerContent]`<br>`FuiDrawerHeader` `fui-drawer-header`<br>`FuiDrawerHeaderNavigation` `fui-drawer-header-navigation`<br>`FuiDrawerHeaderTitle` `fui-drawer-header-title`<br>`FuiDrawerBody` `fui-drawer-body`<br>`FuiDrawerFooter` `fui-drawer-footer` | Implemented | 取り消しは Dialog と同じ |
| `react-teaching-popover` | `TeachingPopover`, `TeachingPopoverTrigger`, `TeachingPopoverSurface`, `TeachingPopoverHeader`, `TeachingPopoverTitle`, `TeachingPopoverBody`, `TeachingPopoverFooter`, `TeachingPopoverCarousel`, `TeachingPopoverCarouselCard`, `TeachingPopoverCarouselNav`, `TeachingPopoverCarouselNavButton`, `TeachingPopoverCarouselPageCount`, `TeachingPopoverCarouselFooter`, `TeachingPopoverCarouselFooterButton` | `/teaching-popover` | `FuiTeachingPopover` `fui-teaching-popover`<br>`FuiTeachingPopoverTrigger` `[fuiTeachingPopoverTrigger]`<br>`FuiTeachingPopoverSurface` `ng-template[fuiTeachingPopoverSurface]`<br>`FuiTeachingPopoverHeader` `fui-teaching-popover-header`<br>`FuiTeachingPopoverTitle` `fui-teaching-popover-title`<br>`FuiTeachingPopoverBody` `fui-teaching-popover-body`<br>`FuiTeachingPopoverFooter` `fui-teaching-popover-footer`<br>`FuiTeachingPopoverCarousel` `fui-teaching-popover-carousel`<br>`FuiTeachingPopoverCarouselCard` `fui-teaching-popover-carousel-card`<br>`FuiTeachingPopoverCarouselNav` `fui-teaching-popover-carousel-nav`<br>`FuiTeachingPopoverCarouselNavButton` `button[fuiTeachingPopoverCarouselNavButton]`<br>`FuiTeachingPopoverCarouselPageCount` `fui-teaching-popover-carousel-page-count`<br>`FuiTeachingPopoverCarouselFooter` `fui-teaching-popover-carousel-footer`<br>`FuiTeachingPopoverCarouselFooterButton` `button[fuiTeachingPopoverCarouselFooterButton]` | Implemented | 既存の `/popover` を拡張し、専用の簡易ステップカルーセルを内蔵 |

## ナビゲーション・メニュー

| React v9 パッケージ | 主要コンポーネント | エントリーポイント | クラス / セレクタ | ステータス | 備考 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `react-breadcrumb` | `Breadcrumb`, `BreadcrumbItem`, `BreadcrumbButton`, `BreadcrumbDivider` | `/breadcrumb` | `FuiBreadcrumb` `fui-breadcrumb`<br>`FuiBreadcrumbItem` `li[fuiBreadcrumbItem]`<br>`FuiBreadcrumbButton` `[fuiBreadcrumbButton]`<br>`FuiBreadcrumbDivider` `li[fuiBreadcrumbDivider]` | Implemented | |
| `react-tabs` | `TabList`, `Tab` | `/tabs` | `FuiTabList` `fui-tab-list`<br>`FuiTab` `button[fuiTab]` | Implemented | |
| `react-menu` | `Menu`, `MenuTrigger`, `MenuPopover`, `MenuList`, `MenuItem`, `MenuItemCheckbox`, `MenuItemRadio`, `MenuItemSwitch`, `MenuItemLink`, `MenuDivider`, `MenuGroup`, `MenuGroupHeader`, `MenuSplitGroup` | `/menu` | `FuiMenu` `fui-menu`<br>`FuiMenuTrigger` `[fuiMenuTrigger]`<br>`FuiMenuPopover` `ng-template[fuiMenuPopover]`<br>`FuiMenuList` `fui-menu-list`<br>`FuiMenuItem` `fui-menu-item` / `a[fuiMenuItem]`<br>`FuiMenuItemCheckbox` `fui-menu-item-checkbox`<br>`FuiMenuItemRadio` `fui-menu-item-radio`<br>`FuiMenuItemSwitch` `fui-menu-item-switch`<br>`FuiMenuDivider` `fui-menu-divider`<br>`FuiMenuGroup` `fui-menu-group`<br>`FuiMenuGroupHeader` `fui-menu-group-header`<br>`FuiMenuSplitGroup` `fui-menu-split-group` | Implemented | `safeZone` はサブメニューごとに指定する。`inline` は Popover API のあるブラウザーで有効。ホバーで開いたサブメニューにはフォーカスを移さない |

## アプリシェル・データ

| React v9 パッケージ | 主要コンポーネント | エントリーポイント | クラス / セレクタ | ステータス | 備考 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `react-nav` | `Nav`, `NavDrawer`, `NavDrawerHeader`, `NavDrawerBody`, `NavDrawerFooter`, `NavItem`, `NavCategory`, `NavCategoryItem`, `NavSubItem`, `NavSubItemGroup`, `NavSectionHeader`, `NavDivider`, `SplitNavItem`, `AppItem`, `AppItemStatic`, `Hamburger` | `/nav` | `FuiNav` `fui-nav` / `nav[fuiNav]`<br>`FuiNavDrawer` `fui-nav-drawer`<br>`FuiNavDrawerHeader` `fui-nav-drawer-header`<br>`FuiNavDrawerBody` `fui-nav-drawer-body`<br>`FuiNavDrawerFooter` `fui-nav-drawer-footer`<br>`FuiNavItem` `button[fuiNavItem]` / `a[fuiNavItem]`<br>`FuiNavCategory` `fui-nav-category`<br>`FuiNavCategoryItem` `button[fuiNavCategoryItem]`<br>`FuiNavSubItemGroup` `fui-nav-sub-item-group`<br>`FuiNavSubItem` `button[fuiNavSubItem]` / `a[fuiNavSubItem]`<br>`FuiNavSectionHeader` `fui-nav-section-header`<br>`FuiNavDivider` `fui-nav-divider`<br>`FuiSplitNavItem` `fui-split-nav-item`<br>`FuiAppItem` `button[fuiAppItem]` / `a[fuiAppItem]`<br>`FuiAppItemStatic` `fui-app-item-static`<br>`FuiHamburger` `button[fuiHamburger]` | Implemented | 既存の `/drawer` を拡張。`a[fuiNavItem]` / `a[fuiNavSubItem]` で `routerLink` と併用可能 |
| `react-toolbar` | `Toolbar`, `ToolbarButton`, `ToolbarToggleButton`, `ToolbarRadioButton`, `ToolbarRadioGroup`, `ToolbarGroup`, `ToolbarDivider` | `/toolbar` | `FuiToolbar` `fui-toolbar`<br>`FuiToolbarButton` `button[fuiToolbarButton]` / `a[fuiToolbarButton]`<br>`FuiToolbarToggleButton` `button[fuiToolbarToggleButton]`<br>`FuiToolbarRadioButton` `button[fuiToolbarRadioButton]`<br>`FuiToolbarRadioGroup` `fui-toolbar-radio-group`<br>`FuiToolbarGroup` `fui-toolbar-group`<br>`FuiToolbarDivider` `fui-toolbar-divider` | Implemented | 既存の `/button`・`/divider` を利用。ロービングフォーカスと `disabledFocusable` に対応 |
| `react-overflow` | `Overflow`, `OverflowItem`, `OverflowDivider` | `/overflow` | `FuiOverflow` `[fuiOverflow]`<br>`FuiOverflowItem` `[fuiOverflowItem]`<br>`FuiOverflowDivider` `[fuiOverflowDivider]`<br>`FuiOverflowMenu` `[fuiOverflowMenu]`<br>`injectFuiOverflow()` | Implemented | `useOverflowMenu` / `useOverflowVisibility` 相当は `[fuiOverflowMenu]` と `injectFuiOverflow()` / `#ov="fuiOverflow"` シグナルで提供 |
| `react-table` | `Table`, `DataGrid` | `/table` | `FuiTable` `table[fuiTable]` / `fui-table`<br>`FuiTableHeader` `thead[fuiTableHeader]` / `fui-table-header`<br>`FuiTableBody` `tbody[fuiTableBody]` / `fui-table-body`<br>`FuiTableRow` `tr[fuiTableRow]` / `fui-table-row`<br>`FuiTableHeaderCell` `th[fuiTableHeaderCell]` / `fui-table-header-cell`<br>`FuiTableCell` `td[fuiTableCell]` / `fui-table-cell`<br>`FuiTableCellLayout` `fui-table-cell-layout`<br>`FuiTableCellActions` `fui-table-cell-actions`<br>`FuiTableSelectionCell` `th[fuiTableSelectionCell]` / `td[fuiTableSelectionCell]` / `fui-table-selection-cell`<br>`FuiTableResizeHandle` `fui-table-resize-handle`<br>`FuiDataGrid` `fui-data-grid`<br>`FuiDataGridHeader` `fui-data-grid-header`<br>`FuiDataGridHeaderCell` `fui-data-grid-header-cell`<br>`FuiDataGridBody` `fui-data-grid-body`<br>`FuiDataGridRow` `fui-data-grid-row`<br>`FuiDataGridCell` `fui-data-grid-cell`<br>`FuiDataGridSelectionCell` `fui-data-grid-selection-cell` | Implemented | Signals ベースの Angular ネイティブ実装（ソート、単一・複数選択、列リサイズ、2D キーボード移動に対応） |
| `react-tree` | `Tree`, `FlatTree`, `TreeItem`, `FlatTreeItem`, `TreeItemLayout`, `TreeItemPersonaLayout` | `/tree` | `FuiTree` `fui-tree`<br>`FuiFlatTree` `fui-flat-tree`<br>`FuiTreeItem` `fui-tree-item`<br>`FuiFlatTreeItem` `fui-flat-tree-item`<br>`FuiTreeItemLayout` `fui-tree-item-layout`<br>`FuiTreeItemPersonaLayout` `fui-tree-item-persona-layout`<br>`createFuiHeadlessFlatTree()` | Implemented | `useHeadlessFlatTree` 相当は Signals ベースの `createFuiHeadlessFlatTree()` で提供 |
| `react-list` | `List`, `ListItem` | `/list` | `FuiList` `ul[fuiList]` / `fui-list`<br>`FuiListItem` `li[fuiListItem]` / `fui-list-item` | Implemented | 選択状態と `navigationMode`（`items` / `composite`）に応じて `role`（`list` / `listbox` / `grid`）とキーボード操作を自動切替 |

## compat パッケージ

`@fluentui/react-components` には含まれず、個別に配布されているパッケージです。

| React v9 パッケージ | 主要コンポーネント | エントリーポイント | Angular クラス / セレクタ | Signal Forms | ステータス | 備考 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `react-datepicker-compat` | `DatePicker` | `/datepicker` | `FuiDatePicker` `fui-datepicker` | `FormValueControl<Date \| null>` | Implemented | `allowTextInput` の入力は Enter とフォーカス離脱で検証し、`validationResult` で通知 |
| `react-calendar-compat` | `Calendar` | `/calendar` | `FuiCalendar` `fui-calendar` | `FormValueControl<Date \| null>` | Implemented | `dateRangeType`（日・週・稼働週・月）の選択範囲は `range` で取得 |
| `react-timepicker-compat` | `TimePicker` | `/timepicker` | `FuiTimePicker` `fui-timepicker` | `FormValueControl<Date \| null>` | Implemented | 既定の表記はロケールに依存しない。`formatDateToTimeString` / `parseTimeStringToDate` で差し替え |

## 基盤パッケージ

UI パッケージ 48 種には数えません。

| React v9 パッケージ | 本ライブラリでの対応 |
| :--- | :--- |
| `react-provider`, `react-theme` | `/theme`（`FluentProvider`、`provideFluentTheme()`、`@fluentui/tokens` の re-export） |
| `react-portal`, `react-positioning` | `@angular/cdk/overlay` と `[fuiOverlayTheme]` |
| `react-tabster`, `react-aria` | `@angular/cdk/a11y` と内部実装（ADR-003） |
| `react-motion` | Out of Scope（CSS アニメーションで代替） |
| `react-utilities`, `react-shared-contexts` | Out of Scope（React 固有） |
| `react-alert`, `react-infobutton`, `react-virtualizer` | Out of Scope（安定版ではない） |

## v0.5.1 の変更点

`v0.5.0` からの不具合修正・視覚パリティ改善・検証基盤の拡充です。

- Storybook の React v9 比較ストーリー（Playground / Matrix）を未作成の 20 コンポーネントへ追加し、全コンポーネントの比較に対応（#168）
- Playwright 実ブラウザ E2E テストに Firefox / WebKit を追加し、3 ブラウザ並列マトリクス CI を導入（#169）
- Storybook 見比べで確認された React v9 との視覚・レイアウト差分を修正（#172, #174, #176）:
  - `FuiCalendar`: 外部テーブルスタイル干渉防止、当日丸・選択枠の余白、週範囲選択の連続帯、週番号表示時のペイン幅、`highlightSelectedMonth` 既定値、`Go to today` の当日月無効化
  - `FuiSwatchPicker` の意図しない折り返し解消、`FuiCarousel`（`Overlay Expanded`）のナビゲーション下部配置、`FuiCheckbox` の `indeterminate`（`mixed`）表現、`FuiDivider` の空テキスト投影時の隙間解消
  - `FuiNavDrawer` のデフォルト幅 `260px`・`FuiNavDrawerBody` の上下 padding、`FuiTable` / `FuiDataGrid` の行高・`extra-small` 下線・混合チェックボックス、`FuiToolbar` のボタンサイズ・水平ディバイダー余白、`FuiPersona` の既定 `avatarColor: 'neutral'`
  - `FuiSelect` / `FuiTagPicker` / `FuiColorPicker` の全幅展開、`FuiSlider` つまみ中央揃え（横・縦）、`FuiTag` の垂直中央揃え・余白調整

## v0.5.0 の変更点

`v0.4.0` からの追加機能・改善です。

- compat パッケージ 3 種（`/calendar`, `/datepicker`, `/timepicker`）を追加し、Signal Forms（`FormValueControl<Date | null>`）および Storybook 比較ストーリーに対応
- 実装済みコンポーネントと `@fluentui/react-components` v9 間の既知の差分を解消:
  - `FuiSplitButton` の全体 `disabled` / `disabledFocusable` 伝播、`FuiSwitch` の `disabledFocusable`、`FuiTooltip` の `[(fuiTooltipVisible)]` 外部制御、`FuiRadio` の単独使用
  - `FuiCombobox` の `filter=true` 部分一致化、`FuiSearchBox` のフォーカス時消去ボタン表示、`FuiCard` の `interactive` 時既定 `focusMode='no-tab'`、`FuiDrawer` の `mountNode` オブジェクト（`FuiDrawerMountNode`）対応
  - `FuiCalendar` / `FuiDatePicker` の `getMarkedDays`（日付マーカー）と `animationDirection`（移動アニメーション）対応
- Playwright による実ブラウザ E2E テスト（全 58 ルートスモーク＋重点インタラクション計 26 件）と CI 実行を導入

## v0.4.0 の変更点

`v0.3.0` からの追加機能・主な改善です。安定版 UI パッケージ 48 種すべてが `Implemented` になりました。

- 新規セカンダリエントリーポイント（16 種）を追加: `/search`, `/infolabel`, `/rating`, `/color-picker`, `/swatch-picker`, `/tags`, `/tag-picker`, `/accordion`, `/carousel`, `/teaching-popover`, `/nav`, `/toolbar`, `/overflow`, `/table`, `/tree`, `/list`
- `FuiDataGrid` に `selectionAppearance`・列の `maxWidth` クランプ・`columnResize` 出力を追加、`FuiTreeItem` に `openChange` 出力を追加、`FuiCarousel` の `align`・`whitespace` および `FuiCarouselViewport.dragThreshold` に対応
- SSR ID の決定性修正（`FuiListItem` / `FuiTreeItem`）、`FuiIdGenerator` の重複 `fui-` プレフィックス除去、`FuiOverlayDrawer` のフォーム連携修正、`FuiTableResizeHandle` / `FuiCarouselViewport` のネイティブポインターリスナー化、`FuiOverflow` の破棄後ガード、`FuiBreadcrumb` の無効アンカー除外、`hexToHsv()` の厳密検証などの品質改善

## v0.3.0 の変更点

`v0.2.0` からの追加機能です。

| エントリーポイント | 追加した機能 |
| :--- | :--- |
| `/dropdown`, `/combobox` | `clearable`、`inlinePopup`、単独の `FuiListbox` |
| `/avatar` | `FuiAvatarGroupPopover` |
| `/card` | `focusMode`、`[fuiCardFloatingAction]` |
| `/spinner` | `delay` |
| `/toast` | `FuiToaster` の `inline` |
| `/popover` | `inline`、`coverTarget` |
| `/dialog`, `/drawer` | `unmountOnClose`、`beforeOpenChange`、`mountNode`（`/drawer` のみ） |
| `/tabs` | `subtle-circular` と `filled-circular` の外観 |
| `/menu` | `inline`、`safeZone`、`FuiMenuItemSwitch`、`FuiMenuSplitGroup` |

React v9 に合わせたため、既存の画面では次の見た目が変わります。

- `FuiDropdown` の最小幅は `160px` から `250px` になる。狭い場所では `min-width` を上書きする。
- ポップアップの選択肢は、`size` によらず文字が `14px` になり、文字色と間隔も変わる。高さの上限は `300px` から `80vh` になり、トリガーの上下の空きに収まらないときはその高さまで縮む。
- `FuiPopover` と `FuiMenu` は、開くときに対象の側から 10px 動く。`fui-menu-group` の項目の間隔は 2px 狭くなる。
- 狭い場所に置いた inline の Drawer は縮む。`size` の幅を保つには `.fui-drawer` に `flex-shrink: 0` を指定する。
- 別のダイアログや Drawer の中で開いた Drawer、および Drawer の中で開いたダイアログの背景は暗くなる。Drawer の背景のフェードは `size` に応じて長くなる。

## v0.2.0 公開時の互換性に関する注意

- 単一選択は `string`、複数選択は `readonly string[]` を渡す。`strictTemplates` でも `multiselect` と値の型の組み合わせは検査されない。
- v0.1.1 と比べ、`viewChild(FuiDropdown)` から取得する `value()` の型は `string | readonly string[]` に広がる。文字列として使う前に `typeof value === 'string'` で絞り込む。
- リストの CSS クラスは `fui-dropdown__listbox` から `fui-listbox` に変更。独自スタイルやテストのセレクターを更新する。
- `FuiActionElement`、`FuiModalBase`、`FuiListboxControlBase` などの `@internal` はエントリーポイント間の参照のためエクスポートを維持する。互換性を保証する公開 API には含めない。
