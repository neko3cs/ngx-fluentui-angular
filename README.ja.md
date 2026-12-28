<p align="center">
  <img
    src="https://raw.githubusercontent.com/neko3cs/ngx-fluentui-angular/main/projects/demo/public/favicon.svg"
    alt="ngx-fluentui-angular"
    width="80"
    height="80"
  />
</p>

<h1 align="center">ngx-fluentui-angular</h1>

<p align="center">
  <a href="./README.md">English</a> | 日本語
</p>

> 実装済み・実装予定のコンポーネントは [コンポーネント対応表](./docs/parity.md) を参照してください。

> **Note:** 本プロジェクトは非公式のコミュニティプロジェクトであり、Microsoft または Google と提携・承認・後援関係にはありません。

Microsoft の **Fluent 2 Design System（`@fluentui/react-components` v9）** に準拠した、Angular ネイティブ実装の UI コンポーネントライブラリ（`@neko3cs/ngx-fluentui-angular`）です。

[ライブデモ](https://ngx-fluentui-angular.neko3cs.net/) | [npm パッケージ](https://www.npmjs.com/package/@neko3cs/ngx-fluentui-angular)

## 対応環境

- Angular 22+ (`@angular/core`, `@angular/common`, `@angular/forms`, `@angular/platform-browser`: `^22.3.0`)
- `@angular/cdk` `^22.3.0`, `@angular/aria` `^22.3.0`
- `@fluentui/tokens` `^1.0.0-alpha.25`（依存パッケージとして自動でインストールされます）
- Zoneless Change Detection（`provideZonelessChangeDetection()`）
- SSR / Hydration / Prerendering に対応

## インストール

```bash
ng add @neko3cs/ngx-fluentui-angular
```

`@angular/cdk` と `@angular/aria` を追加し（CDK を導入済みの場合は `@angular/aria` をそのバージョンに合わせます）、アプリケーション設定に `provideFluentTheme(webLightTheme)` を登録します。

| オプション     | 説明                                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `--project`    | 設定対象のアプリケーション。省略時はカレントディレクトリから判定し、決められない場合は必須                                    |
| `--theme`      | 初期テーマ。`webLightTheme`（既定）, `webDarkTheme`, `teamsLightTheme`, `teamsDarkTheme`, `teamsHighContrastTheme` のいずれか |
| `--skip-theme` | 依存パッケージの追加だけを行い、`provideFluentTheme()` を登録しない                                                           |

手動で設定する場合は、パッケージをインストールしてからクイックスタートの手順 1 を行います。

```bash
npm install @neko3cs/ngx-fluentui-angular @angular/cdk @angular/aria
```

## クイックスタート

### 1. テーマを設定する

`ng add` を使った場合、この設定は完了しています。

```ts
// app.config.ts
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideFluentTheme, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';

export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection(), provideFluentTheme(webLightTheme)],
};
```

### 2. コンポーネントを使う

```ts
import { Component } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';

@Component({
  selector: 'app-hello',
  imports: [FuiButton],
  template: `<button fuiButton appearance="primary" type="button">Hello Fluent</button>`,
})
export class Hello {}
```

### 3. テーマを切り替える

アプリ全体のテーマは `FluentThemeService.setTheme()` で切り替えます。

```ts
import { Component, inject } from '@angular/core';
import { FluentThemeService, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';

@Component({/* ... */})
export class ThemeToggle {
  private readonly themeService = inject(FluentThemeService);

  useDark(): void {
    this.themeService.setTheme(webDarkTheme);
  }
}
```

サブツリーのテーマや `dir` は `<fui-fluent-provider>` で上書きできます。CDK Overlay は `<body>` 直下に描画されるため、`cdkConnectedOverlay` に `[fuiOverlayTheme]` を付与する（または `bindFluentOverlayTheme(overlayRef, injector?)` を呼び出す）ことで、テーマスコープと `dir` をオーバーレイへ伝播できます。

```ts
import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FluentOverlayTheme,
  FluentProvider,
  webDarkTheme,
} from '@neko3cs/ngx-fluentui-angular/theme';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-themed-overlay',
  imports: [CdkConnectedOverlay, CdkOverlayOrigin, FluentOverlayTheme, FluentProvider, FuiButton],
  template: `
    <!-- Subtree theme override and text direction -->
    <fui-fluent-provider [theme]="darkTheme" dir="rtl">
      <button
        fuiButton
        type="button"
        cdkOverlayOrigin
        #origin="cdkOverlayOrigin"
        (click)="open.set(!open())"
      >
        Toggle overlay
      </button>

      <!-- Propagate the theme scope and dir to the CDK overlay (rendered under <body>) -->
      <ng-template
        cdkConnectedOverlay
        fuiOverlayTheme
        [cdkConnectedOverlayOrigin]="origin"
        [cdkConnectedOverlayOpen]="open()"
      >
        <div>Themed overlay content</div>
      </ng-template>
    </fui-fluent-provider>
  `,
})
export class ThemedOverlay {
  protected readonly darkTheme = webDarkTheme;
  protected readonly open = signal(false);
}
```

## 提供コンポーネントとセカンダリエントリーポイント

以下のセカンダリエントリーポイントから個別にインポートできます。ルートの `@neko3cs/ngx-fluentui-angular` からもすべてインポートできます。`v0.5.0` では `/calendar`・`/datepicker`・`/timepicker`（React v9 compat パッケージ）を追加し、安定版 UI パッケージ 48 種の既知の差分をすべて解消するとともに Playwright 実ブラウザ E2E テストを導入しました（詳細は [`docs/parity.md`](./docs/parity.md#v050-%E3%81%AE%E5%A4%89%E6%9B%B4%E7%82%B9) を参照してください）。

`/calendar`・`/datepicker`・`/timepicker` は、React v9 の compat パッケージ（`react-calendar-compat`・`react-datepicker-compat`・`react-timepicker-compat`）の Angular 版です。

**v0.2.0 からの移行**

`@fluentui/react-components` v9 に合わせたため、既存の画面では次の見た目が変わります。

- `FuiDropdown` の最小幅は `160px` から `250px` になります。狭い場所では `min-width` を上書きしてください。
- ポップアップの選択肢は、`size` によらず文字が `14px` になり、文字色と間隔も変わります。高さの上限は `300px` から `80vh` になり、トリガーの上下の空きに収まらないときはその高さまで縮みます。
- `FuiPopover` と `FuiMenu` は、開くときに対象の側から `10px` 動きます。`fui-menu-group` の項目の間隔は `2px` 狭くなります。
- 狭い場所に置いた inline の Drawer は縮みます。`size` の幅を保つには `.fui-drawer` に `flex-shrink: 0` を指定してください。
- 別のダイアログや Drawer の中で開いた Drawer、および Drawer の中で開いたダイアログの背景は暗くなります。Drawer の背景のフェードは `size` に応じて長くなります。

**v0.1.1 からの移行**

- Dropdown と Combobox には、単一選択では文字列、`multiselect` では読み取り専用の文字列配列を渡します。`viewChild(FuiDropdown)` 経由で `value()` を取得した場合は、文字列のメソッドを呼ぶ前に `typeof value === "string"` で型を絞り込んでください。Angular のテンプレート型検査では `multiselect` と値の型の組み合わせを検査できません。
- 独自 CSS やテストのセレクターを `.fui-dropdown__listbox` から `.fui-listbox` に変更してください。単一選択で候補を開いているときに Tab を押すと、現在の候補が確定します。

| エントリーポイント      | 公開シンボル                                                                                                                                                                                                                                                                                                                                                                                                         | セレクタ                                                                                                                                                                                                                                                                                    | Signal Forms                                            |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `/theme`       | `provideFluentTheme`, `FluentThemeService`, `FluentProvider`, `FluentOverlayTheme`, `bindFluentOverlayTheme`, `FLUENT_THEME_SCOPE`, `FLUENT_SUBTREE_THEME`, `createThemeStyleRules`, `getThemeScopeId`, `themeToCssVariables`                                                                                                                                                                                  | `fui-fluent-provider`, `[fuiFluentProvider]`, `[fuiOverlayTheme]`                                                                                                                                                                                                                       | —                                                       |
| `/button`      | `FuiButton`, `FuiButtonIcon`, `FuiButtonAppearance`, `FuiButtonIconPosition`, `FuiButtonShape`, `FuiButtonSize`, `FuiButtonSecondaryContent`, `FuiCompoundButton`, `FuiToggleButton`, `FuiMenuButton`, `FuiMenuButtonIcon`, `FuiSplitButton`                                                                                                                                                                   | `[fuiButtonIcon]`, `button[fuiButton]`, `a[fuiButton]`, `[fuiButtonSecondaryContent]`, `button[fuiCompoundButton]`, `a[fuiCompoundButton]`, `[fuiMenuButtonIcon]`, `button[fuiMenuButton]`, `fui-split-button`, `button[fuiToggleButton]`                                               | —                                                       |
| `/field`       | `FuiField`, `FuiFieldLabel`, `FuiFieldHint`, `FuiFieldValidationMessage`, `FuiFieldValidationIcon`, `FuiFieldControl`, `FUI_FIELD_CONTEXT`, `FuiFieldContext`, `FuiFieldOrientation`, `FuiFieldSize`, `FuiFieldValidationState`, `FuiAriaInvalidValue`                                                                                                                                                         | `fui-field`, `[fuiFieldControl]`, `[fuiFieldLabel]`, `[fuiFieldHint]`, `[fuiFieldValidationMessage]`, `[fuiFieldValidationIcon]`                                                                                                                                                        | —（コントロールをラップ。`[formField]` の状態と併用）                      |
| `/input`       | `FuiInput`, `FuiInputContentBefore`, `FuiInputContentAfter`, `FuiInputAppearance`, `FuiInputSize`                                                                                                                                                                                                                                                                                                              | `fui-input`, `[fuiInputContentBefore]`, `[fuiInputContentAfter]`                                                                                                                                                                                                                        | `FormValueControl<string>`                              |
| `/checkbox`    | `FuiCheckbox`, `FuiCheckboxLabelPosition`, `FuiCheckboxShape`, `FuiCheckboxSize`                                                                                                                                                                                                                                                                                                                               | `fui-checkbox`                                                                                                                                                                                                                                                                          | `FormCheckboxControl`                                   |
| `/link`        | `FuiLink`, `FuiLinkAppearance`                                                                                                                                                                                                                                                                                                                                                                                 | `a[fuiLink]`, `button[fuiLink]`                                                                                                                                                                                                                                                         | —                                                       |
| `/label`       | `FuiLabel`, `FuiLabelSize`, `FuiLabelWeight`                                                                                                                                                                                                                                                                                                                                                                   | `label[fuiLabel]`                                                                                                                                                                                                                                                                       | —                                                       |
| `/textarea`    | `FuiTextarea`, `FuiTextareaAppearance`, `FuiTextareaResize`, `FuiTextareaSize`                                                                                                                                                                                                                                                                                                                                 | `fui-textarea`                                                                                                                                                                                                                                                                          | `FormValueControl<string>`                              |
| `/switch`      | `FuiSwitch`, `FuiSwitchLabelPosition`, `FuiSwitchSize`                                                                                                                                                                                                                                                                                                                                                         | `fui-switch`                                                                                                                                                                                                                                                                            | `FormCheckboxControl`                                   |
| `/radio`       | `FuiRadio`, `FuiRadioGroup`, `FuiRadioGroupLayout`, `FuiRadioLabelPosition`                                                                                                                                                                                                                                                                                                                                    | `fui-radio-group`, `fui-radio`                                                                                                                                                                                                                                                          | `FormValueControl<string>`                              |
| `/slider`      | `FuiSlider`, `FuiSliderSize`                                                                                                                                                                                                                                                                                                                                                                                   | `fui-slider`                                                                                                                                                                                                                                                                            | `FormValueControl<number>`                              |
| `/spinbutton`  | `FuiSpinButton`, `FuiSpinButtonAppearance`, `FuiSpinButtonSize`                                                                                                                                                                                                                                                                                                                                                | `fui-spin-button`                                                                                                                                                                                                                                                                       | `FormValueControl<number \| null>`                      |
| `/select`      | `FuiSelect`, `FuiSelectAppearance`, `FuiSelectSize`                                                                                                                                                                                                                                                                                                                                                            | `fui-select`                                                                                                                                                                                                                                                                            | `FormValueControl<string>`                              |
| `/dropdown`    | `FuiDropdown`, `FuiDropdownAppearance`, `FuiDropdownSize`, `FuiListbox`, `FuiListboxValue`, `FuiOption`, `FuiOptionGroup`                                                                                                                                                                                                                                                                                      | `fui-dropdown`, `fui-listbox`, `fui-option-group`, `fui-option`                                                                                                                                                                                                                         | `FormValueControl<string>`（`multiselect` では `string[]`） |
| `/combobox`    | `FuiCombobox`, `FuiComboboxFilter`                                                                                                                                                                                                                                                                                                                                                                             | `fui-combobox`                                                                                                                                                                                                                                                                          | `FormValueControl<string>`（`multiselect` では `string[]`） |
| `/text`        | `FuiText`, `FuiTextAlign`, `FuiTextFont`, `FuiTextPreset`, `FuiTextSize`, `FuiTextWeight`                                                                                                                                                                                                                                                                                                                      | `[fuiText]`                                                                                                                                                                                                                                                                             | —                                                       |
| `/divider`     | `FuiDivider`, `FuiDividerAlignContent`, `FuiDividerAppearance`                                                                                                                                                                                                                                                                                                                                                 | `fui-divider`                                                                                                                                                                                                                                                                           | —                                                       |
| `/badge`       | `FuiBadge`, `FuiBadgeIcon`, `FuiCounterBadge`, `FuiBadgeAppearance`, `FuiBadgeColor`, `FuiBadgeShape`, `FuiBadgeSize`, `FuiCounterBadgeColor`, `FuiPresenceBadge`, `FuiPresenceStatus`                                                                                                                                                                                                                         | `[fuiBadgeIcon]`, `fui-badge`, `fui-counter-badge`, `fui-presence-badge`                                                                                                                                                                                                                | —                                                       |
| `/avatar`      | `FuiAvatar`, `FuiAvatarIcon`, `FuiAvatarActive`, `FuiAvatarActiveAppearance`, `FuiAvatarColor`, `FuiAvatarShape`, `FuiAvatarSize`, `FuiAvatarGroup`, `FuiAvatarGroupItem`, `FuiAvatarGroupLayout`, `FuiAvatarGroupPopover`, `FuiAvatarGroupPopoverIndicator`                                                                                                                                                                                                              | `fui-avatar-group`, `fui-avatar-group-item`, `fui-avatar-group-popover`, `[fuiAvatarIcon]`, `fui-avatar`                                                                                                                                                                                                            | —                                                       |
| `/persona`     | `FuiPersona`, `FuiPersonaSize`, `FuiPersonaTextPosition`                                                                                                                                                                                                                                                                                                                                                       | `fui-persona`                                                                                                                                                                                                                                                                           | —                                                       |
| `/image`       | `FuiImage`, `FuiImageFit`, `FuiImageShape`                                                                                                                                                                                                                                                                                                                                                                     | `img[fuiImage]`                                                                                                                                                                                                                                                                         | —                                                       |
| `/card`        | `FuiCard`, `FuiCardFloatingAction`, `FuiCardFooter`, `FuiCardFooterAction`, `FuiCardHeader`, `FuiCardHeaderAction`, `FuiCardHeaderDescription`, `FuiCardHeaderImage`, `FuiCardPreview`, `FuiCardPreviewLogo`, `FuiCardAppearance`, `FuiCardFocusMode`, `FuiCardOrientation`, `FuiCardSize`                                                                                                                                                                  | `[fuiCardHeaderImage]`, `[fuiCardHeaderDescription]`, `[fuiCardHeaderAction]`, `[fuiCardPreviewLogo]`, `[fuiCardFooterAction]`, `[fuiCardFloatingAction]`, `fui-card-header`, `fui-card-preview`, `fui-card-footer`, `fui-card`                                                                                    | —                                                       |
| `/spinner`     | `FuiSpinner`, `FuiSpinnerAppearance`, `FuiSpinnerLabelPosition`, `FuiSpinnerSize`                                                                                                                                                                                                                                                                                                                              | `fui-spinner`                                                                                                                                                                                                                                                                           | —                                                       |
| `/progress`    | `FuiProgressBar`, `FuiProgressBarColor`, `FuiProgressBarShape`, `FuiProgressBarThickness`                                                                                                                                                                                                                                                                                                                      | `fui-progress-bar`                                                                                                                                                                                                                                                                      | —                                                       |
| `/skeleton`    | `FuiSkeleton`, `FuiSkeletonItem`, `FuiSkeletonAnimation`, `FuiSkeletonAppearance`, `FuiSkeletonItemShape`, `FuiSkeletonItemSize`                                                                                                                                                                                                                                                                               | `fui-skeleton`, `fui-skeleton-item`                                                                                                                                                                                                                                                     | —                                                       |
| `/message-bar` | `FuiMessageBar`, `FuiMessageBarActions`, `FuiMessageBarBody`, `FuiMessageBarContainerAction`, `FuiMessageBarGroup`, `FuiMessageBarGroupAnimate`, `FuiMessageBarIcon`, `FuiMessageBarIntent`, `FuiMessageBarLayout`, `FuiMessageBarPoliteness`, `FuiMessageBarShape`, `FuiMessageBarTitle`                                                                                                                      | `[fuiMessageBarIcon]`, `[fuiMessageBarContainerAction]`, `fui-message-bar-title`, `fui-message-bar-body`, `fui-message-bar-actions`, `fui-message-bar-group`, `fui-message-bar`                                                                                                         | —                                                       |
| `/toast`       | `FuiToast`, `FuiToastAppearance`, `FuiToastBody`, `FuiToastBodySubtitle`, `FuiToastFooter`, `FuiToastTitle`, `FuiToastTitleAction`, `FuiToastTitleMedia`, `FuiToastTrigger`, `FuiToastContent`, `FuiToastIntent`, `FuiToastOffset`, `FuiToastOptions`, `FuiToastPoliteness`, `FuiToastPosition`, `FuiToastRef`, `FuiToastService`, `FuiToastStatus`, `FuiToastTemplateContext`, `FuiToastUpdate`, `FuiToaster` | `[fuiToastTitleMedia]`, `[fuiToastTitleAction]`, `[fuiToastBodySubtitle]`, `[fuiToastTrigger]`, `fui-toast`, `fui-toast-title`, `fui-toast-body`, `fui-toast-footer`, `fui-toaster`                                                                              | —                                                       |
| `/tooltip`     | `FuiPositioning`, `FuiTooltip`, `FuiTooltipAppearance`, `FuiTooltipRelationship`                                                                                                                                                                                                                                                                                                                               | `[fuiTooltip]`                                                                                                                                                                                                                                                   | —                                                       |
| `/popover`     | `FuiPositioning`, `FuiPopover`, `FuiPopoverAppearance`, `FuiPopoverSize`, `FuiPopoverSurface`, `FuiPopoverTrigger`                                                                                                                                                                                                                                                                                             | `ng-template[fuiPopoverSurface]`, `fui-popover`, `[fuiPopoverTrigger]`                                                                                                                                                                                                                  | —                                                       |
| `/dialog`      | `FuiDialog`, `FuiDialogActions`, `FuiDialogActionsPosition`, `FuiDialogBody`, `FuiDialogContent`, `FuiDialogOpenChange`, `FuiDialogOpenChangeType`, `FuiDialogSurface`, `FuiDialogTitle`, `FuiDialogTitleAction`, `FuiDialogTrigger`, `FuiDialogTriggerAction`, `FuiModalType`                                                                                                                                                                                   | `ng-template[fuiDialogSurface]`, `fui-dialog`, `fui-dialog-body`, `[fuiDialogTitleAction]`, `fui-dialog-title`, `fui-dialog-content`, `fui-dialog-actions`, `[fuiDialogTrigger]`                                                                                                        | —                                                       |
| `/drawer`      | `FuiDialogTrigger`, `FuiDrawer`, `FuiDrawerContent`, `FuiDrawerMountNode`, `FuiDrawerPosition`, `FuiDrawerSize`, `FuiDrawerType`, `FuiInlineDrawer`, `FuiOverlayDrawer`, `FuiDrawerBody`, `FuiDrawerFooter`, `FuiDrawerHeader`, `FuiDrawerHeaderAction`, `FuiDrawerHeaderNavigation`, `FuiDrawerHeaderTitle`                                                                                                                         | `fui-drawer-header`, `fui-drawer-header-navigation`, `[fuiDrawerHeaderAction]`, `fui-drawer-header-title`, `fui-drawer-body`, `fui-drawer-footer`, `ng-template[fuiDrawerContent]`, `fui-overlay-drawer`, `fui-inline-drawer`, `fui-drawer`                                             | —                                                       |
| `/breadcrumb`  | `FuiBreadcrumb`, `FuiBreadcrumbButton`, `FuiBreadcrumbDivider`, `FuiBreadcrumbFocusMode`, `FuiBreadcrumbItem`, `FuiBreadcrumbSize`                                                                                                                                                                                                                                                                             | `fui-breadcrumb`, `li[fuiBreadcrumbItem]`, `li[fuiBreadcrumbDivider]`, `a[fuiBreadcrumbButton]`, `button[fuiBreadcrumbButton]`                                                                                                                                                          | —                                                       |
| `/tabs`        | `FuiTab`, `FuiTabIcon`, `FuiTabList`, `FuiTabListAppearance`, `FuiTabListSize`                                                                                                                                                                                                                                                                                                                                 | `[fuiTabIcon]`, `fui-tab-list`, `button[fuiTab]`                                                                                                                                                                                                                                        | —                                                       |
| `/menu`            | `FuiPositioning`, `FuiCheckedValues`, `FuiMenu`, `FuiMenuPopover`, `FuiMenuSafeZone`, `FuiMenuTrigger`, `FuiMenuDivider`, `FuiMenuGroup`, `FuiMenuGroupHeader`, `FuiMenuItem`, `FuiMenuItemCheckbox`, `FuiMenuItemIcon`, `FuiMenuItemRadio`, `FuiMenuItemSecondaryContent`, `FuiMenuItemSwitch`, `FuiMenuList`, `FuiMenuSplitGroup`                                                                            | `[fuiMenuItemIcon]`, `[fuiMenuItemSecondaryContent]`, `fui-menu-list`, `fui-menu-item`, `a[fuiMenuItem]`, `fui-menu-item-checkbox`, `fui-menu-item-radio`, `fui-menu-item-switch`, `fui-menu-divider`, `fui-menu-group`, `fui-menu-group-header`, `fui-menu-split-group`, `ng-template[fuiMenuPopover]`, `fui-menu`, `[fuiMenuTrigger]` | —                                                       |
| `/search`          | `FuiSearchBox`, `FuiSearchBoxContentBefore`, `FuiSearchBoxContentAfter`, `FuiSearchBoxAppearance`, `FuiSearchBoxSize`                                                                                                                                                                                                                                                                                          | `fui-search-box`, `[fuiSearchBoxContentBefore]`, `[fuiSearchBoxContentAfter]`                                                                                                                                                                                                           | `FormValueControl<string>`                              |
| `/infolabel`       | `FuiInfoLabel`, `FuiInfoButton`, `FuiInfoContent`, `FuiInfoButtonSize`                                                                                                                                                                                                                                                                                                                                         | `fui-info-label`, `fui-info-button`, `ng-template[fuiInfoContent]`                                                                                                                                                                                                                      | —                                                       |
| `/rating`          | `FuiRating`, `FuiRatingDisplay`, `FuiRatingItem`, `FuiRatingIconFilled`, `FuiRatingIconOutline`, `FuiRatingColor`, `FuiRatingSize`, `FuiRatingStep`, `FuiRatingItemLabelFn`                                                                                                                                                                                                                                    | `fui-rating`, `fui-rating-display`, `fui-rating-item`, `ng-template[fuiRatingIconFilled]`, `ng-template[fuiRatingIconOutline]`                                                                                                                                                          | `FormValueControl<number>`                              |
| `/color-picker`    | `FuiColorPicker`, `FuiColorArea`, `FuiColorSlider`, `FuiAlphaSlider`, `FuiHsvColor`, `FuiHslColor`, `FuiColorChannel`, `FuiColorPickerShape`, `hexToHsv`, `hsvToHex`, `hsvToHsl`, `hsvToCssString`                                                                                                                                                                                                             | `fui-color-picker`, `fui-color-area`, `fui-color-slider`, `fui-alpha-slider`                                                                                                                                                                                                            | `FormValueControl<FuiHsvColor>`                         |
| `/swatch-picker`   | `FuiSwatchPicker`, `FuiSwatchPickerRow`, `FuiColorSwatch`, `FuiImageSwatch`, `FuiEmptySwatch`, `FuiSwatchPickerFocusMode`, `FuiSwatchPickerLayout`, `FuiSwatchShape`, `FuiSwatchSize`, `FuiSwatchSpacing`                                                                                                                                                                                                      | `fui-swatch-picker`, `fui-swatch-picker-row`, `button[fuiColorSwatch]`, `button[fuiImageSwatch]`, `button[fuiEmptySwatch]`                                                                                                                                                              | `FormValueControl<string>`                              |
| `/tags`            | `FuiTag`, `FuiTagGroup`, `FuiInteractionTag`, `FuiInteractionTagPrimary`, `FuiInteractionTagSecondary`, `FuiTagIcon`, `FuiTagMedia`, `FuiTagSecondaryText`, `FuiTagAppearance`, `FuiTagShape`, `FuiTagSize`, `FuiTagGroupRole`                                                                                                                                                                                 | `fui-tag`, `fui-tag-group`, `fui-interaction-tag`, `button[fuiInteractionTagPrimary]`, `button[fuiInteractionTagSecondary]`, `[fuiTagIcon]`, `[fuiTagMedia]`, `[fuiTagSecondaryText]`                                                                                                   | —                                                       |
| `/tag-picker`      | `FuiTagPicker`, `FuiTagPickerControl`, `FuiTagPickerGroup`, `FuiTagPickerInput`, `FuiTagPickerButton`, `FuiTagPickerList`, `FuiTagPickerOption`, `FuiTagPickerOptionGroup`, `FuiTagPickerOptionMedia`, `FuiTagPickerOptionSecondaryContent`, `FuiTagPickerSecondaryAction`                                                                                                                                     | `fui-tag-picker`, `fui-tag-picker-control`, `fui-tag-picker-group`, `input[fuiTagPickerInput]`, `button[fuiTagPickerButton]`, `fui-tag-picker-list`, `fui-tag-picker-option`, `fui-tag-picker-option-group`                                                                             | `FormValueControl<readonly string[]>`                   |
| `/accordion`       | `FuiAccordion`, `FuiAccordionItem`, `FuiAccordionHeader`, `FuiAccordionPanel`, `FuiAccordionHeaderSize`, `FuiAccordionHeaderExpandIconPosition`, `FuiAccordionNavigation`, `FuiAccordionToggleEvent`                                                                                                                                                                                                           | `fui-accordion`, `fui-accordion-item`, `fui-accordion-header`, `fui-accordion-panel`                                                                                                                                                                                                    | —                                                       |
| `/carousel`        | `FuiCarousel`, `FuiCarouselViewport`, `FuiCarouselSlider`, `FuiCarouselCard`, `FuiCarouselNavContainer`, `FuiCarouselNav`, `FuiCarouselNavButton`, `FuiCarouselNavImageButton`, `FuiCarouselButton`, `FuiCarouselAutoplayButton`                                                                                                                                                                             | `fui-carousel`, `fui-carousel-viewport`, `fui-carousel-slider`, `fui-carousel-card`, `fui-carousel-nav-container`, `fui-carousel-nav`, `button[fuiCarouselNavButton]`, `button[fuiCarouselNavImageButton]`, `button[fuiCarouselButton]`, `button[fuiCarouselAutoplayButton]`              | —                                                       |
| `/teaching-popover`| `FuiTeachingPopover`, `FuiTeachingPopoverTrigger`, `FuiTeachingPopoverSurface`, `FuiTeachingPopoverHeader`, `FuiTeachingPopoverTitle`, `FuiTeachingPopoverBody`, `FuiTeachingPopoverFooter`, `FuiTeachingPopoverCarousel`, `FuiTeachingPopoverCarouselCard`, `FuiTeachingPopoverCarouselNav`, `FuiTeachingPopoverCarouselNavButton`, `FuiTeachingPopoverCarouselPageCount`, `FuiTeachingPopoverCarouselFooter`, `FuiTeachingPopoverCarouselFooterButton` | `fui-teaching-popover`, `[fuiTeachingPopoverTrigger]`, `ng-template[fuiTeachingPopoverSurface]`, `fui-teaching-popover-header`, `fui-teaching-popover-title`, `fui-teaching-popover-body`, `fui-teaching-popover-footer`, `fui-teaching-popover-carousel`, `fui-teaching-popover-carousel-card` | —                                                       |
| `/nav`             | `FuiNav`, `FuiNavDrawer`, `FuiNavDrawerHeader`, `FuiNavDrawerBody`, `FuiNavDrawerFooter`, `FuiNavItem`, `FuiNavCategory`, `FuiNavCategoryItem`, `FuiNavSubItemGroup`, `FuiNavSubItem`, `FuiNavSectionHeader`, `FuiNavDivider`, `FuiSplitNavItem`, `FuiAppItem`, `FuiAppItemStatic`, `FuiHamburger`                                                                                                           | `fui-nav`, `nav[fuiNav]`, `fui-nav-drawer`, `button[fuiNavItem]`, `a[fuiNavItem]`, `fui-nav-category`, `button[fuiNavCategoryItem]`, `fui-nav-sub-item-group`, `button[fuiNavSubItem]`, `a[fuiNavSubItem]`, `fui-split-nav-item`, `button[fuiHamburger]`                                  | —                                                       |
| `/toolbar`         | `FuiToolbar`, `FuiToolbarButton`, `FuiToolbarToggleButton`, `FuiToolbarRadioButton`, `FuiToolbarRadioGroup`, `FuiToolbarGroup`, `FuiToolbarDivider`                                                                                                                                                                                                                                                            | `fui-toolbar`, `button[fuiToolbarButton]`, `a[fuiToolbarButton]`, `button[fuiToolbarToggleButton]`, `button[fuiToolbarRadioButton]`, `fui-toolbar-radio-group`, `fui-toolbar-group`, `fui-toolbar-divider`                                                                              | —                                                       |
| `/overflow`        | `FuiOverflow`, `FuiOverflowItem`, `FuiOverflowDivider`, `FuiOverflowMenu`, `injectFuiOverflow`                                                                                                                                                                                                                                                                                                                 | `[fuiOverflow]`, `[fuiOverflowItem]`, `[fuiOverflowDivider]`, `[fuiOverflowMenu]`                                                                                                                                                                                                       | —                                                       |
| `/table`           | `FuiTable`, `FuiTableHeader`, `FuiTableBody`, `FuiTableRow`, `FuiTableHeaderCell`, `FuiTableCell`, `FuiTableCellLayout`, `FuiTableCellActions`, `FuiTableSelectionCell`, `FuiTableResizeHandle`, `FuiDataGrid`, `FuiDataGridHeader`, `FuiDataGridHeaderCell`, `FuiDataGridBody`, `FuiDataGridRow`, `FuiDataGridCell`, `FuiDataGridSelectionCell`                                                               | `table[fuiTable]`, `fui-table`, `fui-data-grid`, `fui-data-grid-header`, `fui-data-grid-header-cell`, `fui-data-grid-body`, `fui-data-grid-row`, `fui-data-grid-cell`, `fui-data-grid-selection-cell`, `fui-table-resize-handle`                                                        | —                                                       |
| `/tree`            | `FuiTree`, `FuiFlatTree`, `FuiTreeItem`, `FuiFlatTreeItem`, `FuiTreeItemLayout`, `FuiTreeItemPersonaLayout`, `createFuiHeadlessFlatTree`                                                                                                                                                                                                                                                                       | `fui-tree`, `fui-flat-tree`, `fui-tree-item`, `fui-flat-tree-item`, `fui-tree-item-layout`, `fui-tree-item-persona-layout`                                                                                                                                                              | —                                                       |
| `/list`            | `FuiList`, `FuiListItem`, `calculateFuiListRole`, `calculateFuiListItemRole`                                                                                                                                                                                                                                                                                                                                   | `ul[fuiList]`, `fui-list`, `li[fuiListItem]`, `fui-list-item`                                                                                                                                                                                                                           | —                                                       |
| `/calendar` | `FuiCalendar`, `FuiCalendarAnimationDirection`, `FuiCalendarGetMarkedDays`, `FuiCalendarStrings`, `FuiDateRangeType`, `FuiDayOfWeek`, `FuiDateFormatting`, 日付ユーティリティ | `fui-calendar` | `FormValueControl<Date \| null>` |
| `/datepicker` | `FuiDatePicker`, `FuiDatePickerStrings`, `FuiDatePickerValidationError`, `FuiDatePickerValidationResult` | `fui-datepicker` | `FormValueControl<Date \| null>` |
| `/timepicker` | `FuiTimePicker`, `FuiTimePickerHourCycle`, `FuiTimeSelectionData`, `FuiTimeOption` | `fui-timepicker` | `FormValueControl<Date \| null>` |
| `/core`            | `FUI_VERSION`                                                                                                                                                                                                                                                                                                                                                                                                  | —                                                                                                                                                                                                                                                                                       | —                                                       |

`/theme` は `@fluentui/tokens` の以下のシンボルも再エクスポートするため、個別にインストールする必要はありません。

- テーマ: `webLightTheme`, `webDarkTheme`, `teamsLightTheme`, `teamsDarkTheme`, `teamsHighContrastTheme`
- テーマ生成関数: `createLightTheme`, `createDarkTheme`, `createTeamsDarkTheme`, `createHighContrastTheme`
- トークンと型: `tokens`, `Theme`, `PartialTheme`, `BrandVariants`

## Signal Forms 連携例

`<fui-input>` / `<fui-textarea>` / `<fui-search-box>` / `<fui-select>` / `<fui-dropdown>` / `<fui-combobox>` / `<fui-calendar>` / `<fui-datepicker>` / `<fui-timepicker>` / `<fui-listbox>` / `<fui-radio-group>` / `<fui-slider>` / `<fui-spin-button>` / `<fui-rating>` / `<fui-color-picker>` / `<fui-swatch-picker>` / `<fui-tag-picker>` / `<fui-switch>` / `<fui-checkbox>` は `@angular/forms/signals` の `[formField]` で直接バインドでき、`<fui-field>` でラベル・必須表示・検証メッセージを表示できます。

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiCheckbox } from '@neko3cs/ngx-fluentui-angular/checkbox';
import { FuiDropdown, FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-signup',
  imports: [FormField, FuiButton, FuiCheckbox, FuiDropdown, FuiField, FuiInput, FuiOption],
  template: `
    <form (submit)="$event.preventDefault(); submit()">
      <fui-field
        label="Email"
        [required]="f.email().required()"
        [validationState]="showError(f.email()) ? 'error' : 'none'"
        [validationMessage]="showError(f.email()) ? f.email().errors()[0]?.message : undefined"
      >
        <fui-input [formField]="f.email" type="email" />
      </fui-field>

      <fui-field
        label="Favorite pet"
        [required]="f.pet().required()"
        [validationState]="showError(f.pet()) ? 'error' : 'none'"
        [validationMessage]="showError(f.pet()) ? f.pet().errors()[0]?.message : undefined"
      >
        <fui-dropdown [formField]="f.pet" placeholder="Select a pet">
          <fui-option value="cat">Cat</fui-option>
          <fui-option value="dog">Dog</fui-option>
        </fui-dropdown>
      </fui-field>

      <fui-field
        [required]="f.accepted().required()"
        [validationState]="showError(f.accepted()) ? 'error' : 'none'"
        [validationMessage]="
          showError(f.accepted()) ? f.accepted().errors()[0]?.message : undefined
        "
      >
        <fui-checkbox [formField]="f.accepted" label="I agree to the terms of service" />
      </fui-field>

      <button fuiButton type="submit" appearance="primary">Submit</button>
    </form>
  `,
})
export class Signup {
  protected readonly model = signal({ email: '', pet: '', accepted: false });
  protected readonly f = form(this.model, (path) => {
    required(path.email, { message: 'Email is required.' });
    email(path.email, { message: 'Enter a valid email address.' });
    required(path.pet, { message: 'Please select a pet.' });
    required(path.accepted, { message: 'You must accept the terms.' });
  });

  protected showError(state: { touched(): boolean; invalid(): boolean }): boolean {
    return state.touched() && state.invalid();
  }

  protected submit(): void {
    if (this.f().valid()) {
      // Submit this.model()
    } else {
      this.f().markAsTouched();
    }
  }
}
```

## 特徴（設計方針）

- **Fluent 2 公式デザイントークン採用**: `@fluentui/tokens`（`webLightTheme`, `webDarkTheme` 等）をそのまま利用し、Fluent 2 の配色・タイポグラフィ・ダークモード・ハイコントラストを忠実に再現
- **Angular ネイティブ実装**: Light DOM・Standalone Components・Signals ベースで構築し、`@fluentui/react-components` v9 の見た目・アクセシビリティ・業務アプリ向けコンポーネント群（Dialog, Drawer, Toast, Table, DatePicker 等）を追従
- **Signal Forms 第一級サポート**: `@angular/forms/signals` の `FormValueControl` / `FormCheckboxControl` による型安全なフォーム連携
- **Zoneless & SSR 対応**: `provideZonelessChangeDetection()` および Angular SSR / Hydration を標準サポート
- **Tree-shaking 最適化**: コンポーネントごとのセカンダリエントリーポイント（`@neko3cs/ngx-fluentui-angular/button` 等）を提供

## Agent Skill（AI コーディングエージェント向け）

Claude Code・Antigravity・Codex・Cursor などの AI コーディングエージェントが、`fui-*` / `[fui*]` セレクタ、セカンダリエントリーポイント、Signal Forms 連携、Fluent 2 デザイントークンを正しく扱えるようにする Agent Skill を [`skills/ngx-fluentui-angular/SKILL.md`](./skills/ngx-fluentui-angular/SKILL.md) に同梱しています。

```bash
npx skills add neko3cs/ngx-fluentui-angular
```

## ドキュメント・ロードマップ

- ライブデモ: [https://ngx-fluentui-angular.neko3cs.net/](https://ngx-fluentui-angular.neko3cs.net/)
- アーキテクチャ・ADR: [docs/architecture.md](./docs/architecture.md)
- テスト方針: [docs/tests.md](./docs/tests.md)
- コンポーネント対応表・ロードマップ: [docs/parity.md](./docs/parity.md)

## ライセンス

[MIT](./LICENSE)
