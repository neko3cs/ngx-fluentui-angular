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
  English | <a href="./README.ja.md">日本語</a>
</p>

> See the [component parity matrix](./docs/parity.md) (Japanese) for implemented and planned components.

> **Note:** This is an unofficial community project and is not affiliated with, endorsed by, or sponsored by Microsoft or Google.

An Angular-native UI component library (`@neko3cs/ngx-fluentui-angular`) following Microsoft's **Fluent 2 Design System (`@fluentui/react-components` v9)**.

[Live Demo](https://ngx-fluentui-angular.neko3cs.net/) | [npm Package](https://www.npmjs.com/package/@neko3cs/ngx-fluentui-angular)

## Supported Environments

- Angular 22+ (`@angular/core`, `@angular/common`, `@angular/forms`, `@angular/platform-browser`: `^22.3.0`)
- `@angular/cdk` `^22.3.0`, `@angular/aria` `^22.3.0`
- `@fluentui/tokens` `^1.0.0-alpha.25` (installed automatically as a dependency)
- Zoneless Change Detection (`provideZonelessChangeDetection()`)
- SSR / Hydration / Prerendering

## Installation

```bash
ng add @neko3cs/ngx-fluentui-angular
```

This adds `@angular/cdk` and `@angular/aria` (aligned with the CDK version you already use, if any), and registers `provideFluentTheme(webLightTheme)` in your application config.

| Option         | Description                                                                                                                |
| -------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `--project`    | Application to configure. Defaults to the one in the current directory; required when it cannot be determined              |
| `--theme`      | Initial theme: `webLightTheme` (default), `webDarkTheme`, `teamsLightTheme`, `teamsDarkTheme`, or `teamsHighContrastTheme` |
| `--skip-theme` | Only add the dependencies, without registering `provideFluentTheme()`                                                      |

To set up manually instead, install the packages and follow step 1 of the Quick Start:

```bash
npm install @neko3cs/ngx-fluentui-angular @angular/cdk @angular/aria
```

## Quick Start

### 1. Provide the theme

`ng add` already does this for you.

```ts
// app.config.ts
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideFluentTheme, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';

export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection(), provideFluentTheme(webLightTheme)],
};
```

### 2. Use a component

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

### 3. Switch themes

Switch the application-wide theme with `FluentThemeService.setTheme()`:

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

Override the theme (or `dir`) for a subtree with `<fui-fluent-provider>`. Because CDK overlays render under `<body>`, add `[fuiOverlayTheme]` to `cdkConnectedOverlay` (or call `bindFluentOverlayTheme(overlayRef, injector?)`) to propagate the theme scope and `dir` to the overlay:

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

## Components & Secondary Entry Points

Import components from the secondary entry points below or from `@neko3cs/ngx-fluentui-angular`, which re-exports them. Version `0.5.0` adds `/calendar`, `/datepicker`, and `/timepicker` (React v9 compat packages), resolves all known v9 parity gaps across the 48 stable UI packages, and introduces Playwright E2E testing (see [`docs/parity.md`](./docs/parity.md#v050-%E3%81%AE%E5%A4%89%E6%9B%B4%E7%82%B9)).

`/calendar`, `/datepicker` and `/timepicker` are Angular versions of the React v9 compat packages (`react-calendar-compat`, `react-datepicker-compat`, `react-timepicker-compat`).

**Upgrading from v0.2.0**

Visual adjustments made to match `@fluentui/react-components` v9:

- `FuiDropdown` minimum width changes from `160px` to `250px`. Override `min-width` in narrow layouts.
- Popup option text is `14px` regardless of `size`, with updated text color and spacing. Maximum height changes from `300px` to `80vh` and shrinks to fit the available space above or below the trigger.
- `FuiPopover` and `FuiMenu` slide `10px` from the target side when opening. Spacing between items in `fui-menu-group` decreases by `2px`.
- Inline `FuiDrawer` shrinks in narrow containers. Set `flex-shrink: 0` on `.fui-drawer` to preserve its `size` width.
- Drawers opened inside another dialog or drawer, and dialogs opened inside a drawer, dim the backdrop. The drawer backdrop fade duration scales with `size`.

**Upgrading from v0.1.1**

- Dropdown and Combobox use a string for single selection and a readonly string array for `multiselect`. If you read `value()` through `viewChild(FuiDropdown)`, narrow the result with `typeof value === "string"` before using string methods. Angular template checking does not enforce the relationship between `multiselect` and the value type.
- Update custom CSS and test selectors from `.fui-dropdown__listbox` to `.fui-listbox`. In single-select mode, Tab commits the active option in an open popup.

| Entry point    | Public symbols                                                                                                                                                                                                                                                                                                                                                                                                 | Selectors                                                                                                                                                                                                                                                                               | Signal Forms                                               |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `/theme`       | `provideFluentTheme`, `FluentThemeService`, `FluentProvider`, `FluentOverlayTheme`, `bindFluentOverlayTheme`, `FLUENT_THEME_SCOPE`, `FLUENT_SUBTREE_THEME`, `createThemeStyleRules`, `getThemeScopeId`, `themeToCssVariables`                                                                                                                                                                                  | `fui-fluent-provider`, `[fuiFluentProvider]`, `[fuiOverlayTheme]`                                                                                                                                                                                                                       | —                                                          |
| `/button`      | `FuiButton`, `FuiButtonIcon`, `FuiButtonAppearance`, `FuiButtonIconPosition`, `FuiButtonShape`, `FuiButtonSize`, `FuiButtonSecondaryContent`, `FuiCompoundButton`, `FuiToggleButton`, `FuiMenuButton`, `FuiMenuButtonIcon`, `FuiSplitButton`                                                                                                                                                                   | `[fuiButtonIcon]`, `button[fuiButton]`, `a[fuiButton]`, `[fuiButtonSecondaryContent]`, `button[fuiCompoundButton]`, `a[fuiCompoundButton]`, `[fuiMenuButtonIcon]`, `button[fuiMenuButton]`, `fui-split-button`, `button[fuiToggleButton]`                                               | —                                                          |
| `/field`       | `FuiField`, `FuiFieldLabel`, `FuiFieldHint`, `FuiFieldValidationMessage`, `FuiFieldValidationIcon`, `FuiFieldControl`, `FUI_FIELD_CONTEXT`, `FuiFieldContext`, `FuiFieldOrientation`, `FuiFieldSize`, `FuiFieldValidationState`, `FuiAriaInvalidValue`                                                                                                                                                         | `fui-field`, `[fuiFieldControl]`, `[fuiFieldLabel]`, `[fuiFieldHint]`, `[fuiFieldValidationMessage]`, `[fuiFieldValidationIcon]`                                                                                                                                                        | — (wraps controls; works with `[formField]` state)         |
| `/input`       | `FuiInput`, `FuiInputContentBefore`, `FuiInputContentAfter`, `FuiInputAppearance`, `FuiInputSize`                                                                                                                                                                                                                                                                                                              | `fui-input`, `[fuiInputContentBefore]`, `[fuiInputContentAfter]`                                                                                                                                                                                                                        | `FormValueControl<string>`                                 |
| `/checkbox`    | `FuiCheckbox`, `FuiCheckboxLabelPosition`, `FuiCheckboxShape`, `FuiCheckboxSize`                                                                                                                                                                                                                                                                                                                               | `fui-checkbox`                                                                                                                                                                                                                                                                          | `FormCheckboxControl`                                      |
| `/link`        | `FuiLink`, `FuiLinkAppearance`                                                                                                                                                                                                                                                                                                                                                                                 | `a[fuiLink]`, `button[fuiLink]`                                                                                                                                                                                                                                                         | —                                                          |
| `/label`       | `FuiLabel`, `FuiLabelSize`, `FuiLabelWeight`                                                                                                                                                                                                                                                                                                                                                                   | `label[fuiLabel]`                                                                                                                                                                                                                                                                       | —                                                          |
| `/textarea`    | `FuiTextarea`, `FuiTextareaAppearance`, `FuiTextareaResize`, `FuiTextareaSize`                                                                                                                                                                                                                                                                                                                                 | `fui-textarea`                                                                                                                                                                                                                                                                          | `FormValueControl<string>`                                 |
| `/switch`      | `FuiSwitch`, `FuiSwitchLabelPosition`, `FuiSwitchSize`                                                                                                                                                                                                                                                                                                                                                         | `fui-switch`                                                                                                                                                                                                                                                                            | `FormCheckboxControl`                                      |
| `/radio`       | `FuiRadio`, `FuiRadioGroup`, `FuiRadioGroupLayout`, `FuiRadioLabelPosition`                                                                                                                                                                                                                                                                                                                                    | `fui-radio-group`, `fui-radio`                                                                                                                                                                                                                                                          | `FormValueControl<string>`                                 |
| `/slider`      | `FuiSlider`, `FuiSliderSize`                                                                                                                                                                                                                                                                                                                                                                                   | `fui-slider`                                                                                                                                                                                                                                                                            | `FormValueControl<number>`                                 |
| `/spinbutton`  | `FuiSpinButton`, `FuiSpinButtonAppearance`, `FuiSpinButtonSize`                                                                                                                                                                                                                                                                                                                                                | `fui-spin-button`                                                                                                                                                                                                                                                                       | `FormValueControl<number \| null>`                         |
| `/select`      | `FuiSelect`, `FuiSelectAppearance`, `FuiSelectSize`                                                                                                                                                                                                                                                                                                                                                            | `fui-select`                                                                                                                                                                                                                                                                            | `FormValueControl<string>`                                 |
| `/dropdown`    | `FuiDropdown`, `FuiDropdownAppearance`, `FuiDropdownSize`, `FuiListbox`, `FuiListboxValue`, `FuiOption`, `FuiOptionGroup`                                                                                                                                                                                                                                                                                      | `fui-dropdown`, `fui-listbox`, `fui-option-group`, `fui-option`                                                                                                                                                                                                                         | `FormValueControl<string>` (`string[]` with `multiselect`) |
| `/combobox`    | `FuiCombobox`, `FuiComboboxFilter`                                                                                                                                                                                                                                                                                                                                                                             | `fui-combobox`                                                                                                                                                                                                                                                                          | `FormValueControl<string>` (`string[]` with `multiselect`) |
| `/text`        | `FuiText`, `FuiTextAlign`, `FuiTextFont`, `FuiTextPreset`, `FuiTextSize`, `FuiTextWeight`                                                                                                                                                                                                                                                                                                                      | `[fuiText]`                                                                                                                                                                                                                                                                             | —                                                          |
| `/divider`     | `FuiDivider`, `FuiDividerAlignContent`, `FuiDividerAppearance`                                                                                                                                                                                                                                                                                                                                                 | `fui-divider`                                                                                                                                                                                                                                                                           | —                                                          |
| `/badge`       | `FuiBadge`, `FuiBadgeIcon`, `FuiCounterBadge`, `FuiBadgeAppearance`, `FuiBadgeColor`, `FuiBadgeShape`, `FuiBadgeSize`, `FuiCounterBadgeColor`, `FuiPresenceBadge`, `FuiPresenceStatus`                                                                                                                                                                                                                         | `[fuiBadgeIcon]`, `fui-badge`, `fui-counter-badge`, `fui-presence-badge`                                                                                                                                                                                                                | —                                                          |
| `/avatar`      | `FuiAvatar`, `FuiAvatarIcon`, `FuiAvatarActive`, `FuiAvatarActiveAppearance`, `FuiAvatarColor`, `FuiAvatarShape`, `FuiAvatarSize`, `FuiAvatarGroup`, `FuiAvatarGroupItem`, `FuiAvatarGroupLayout`, `FuiAvatarGroupPopover`, `FuiAvatarGroupPopoverIndicator`                                                                                                                                                                                                              | `fui-avatar-group`, `fui-avatar-group-item`, `fui-avatar-group-popover`, `[fuiAvatarIcon]`, `fui-avatar`                                                                                                                                                                                                            | —                                                          |
| `/persona`     | `FuiPersona`, `FuiPersonaSize`, `FuiPersonaTextPosition`                                                                                                                                                                                                                                                                                                                                                       | `fui-persona`                                                                                                                                                                                                                                                                           | —                                                          |
| `/image`       | `FuiImage`, `FuiImageFit`, `FuiImageShape`                                                                                                                                                                                                                                                                                                                                                                     | `img[fuiImage]`                                                                                                                                                                                                                                                                         | —                                                          |
| `/card`        | `FuiCard`, `FuiCardFloatingAction`, `FuiCardFooter`, `FuiCardFooterAction`, `FuiCardHeader`, `FuiCardHeaderAction`, `FuiCardHeaderDescription`, `FuiCardHeaderImage`, `FuiCardPreview`, `FuiCardPreviewLogo`, `FuiCardAppearance`, `FuiCardFocusMode`, `FuiCardOrientation`, `FuiCardSize`                                                                                                                                                                  | `[fuiCardHeaderImage]`, `[fuiCardHeaderDescription]`, `[fuiCardHeaderAction]`, `[fuiCardPreviewLogo]`, `[fuiCardFooterAction]`, `[fuiCardFloatingAction]`, `fui-card-header`, `fui-card-preview`, `fui-card-footer`, `fui-card`                                                                                    | —                                                          |
| `/spinner`     | `FuiSpinner`, `FuiSpinnerAppearance`, `FuiSpinnerLabelPosition`, `FuiSpinnerSize`                                                                                                                                                                                                                                                                                                                              | `fui-spinner`                                                                                                                                                                                                                                                                           | —                                                          |
| `/progress`    | `FuiProgressBar`, `FuiProgressBarColor`, `FuiProgressBarShape`, `FuiProgressBarThickness`                                                                                                                                                                                                                                                                                                                      | `fui-progress-bar`                                                                                                                                                                                                                                                                      | —                                                          |
| `/skeleton`    | `FuiSkeleton`, `FuiSkeletonItem`, `FuiSkeletonAnimation`, `FuiSkeletonAppearance`, `FuiSkeletonItemShape`, `FuiSkeletonItemSize`                                                                                                                                                                                                                                                                               | `fui-skeleton`, `fui-skeleton-item`                                                                                                                                                                                                                                                     | —                                                          |
| `/message-bar` | `FuiMessageBar`, `FuiMessageBarActions`, `FuiMessageBarBody`, `FuiMessageBarContainerAction`, `FuiMessageBarGroup`, `FuiMessageBarGroupAnimate`, `FuiMessageBarIcon`, `FuiMessageBarIntent`, `FuiMessageBarLayout`, `FuiMessageBarPoliteness`, `FuiMessageBarShape`, `FuiMessageBarTitle`                                                                                                                      | `[fuiMessageBarIcon]`, `[fuiMessageBarContainerAction]`, `fui-message-bar-title`, `fui-message-bar-body`, `fui-message-bar-actions`, `fui-message-bar-group`, `fui-message-bar`                                                                                                         | —                                                          |
| `/toast`       | `FuiToast`, `FuiToastAppearance`, `FuiToastBody`, `FuiToastBodySubtitle`, `FuiToastFooter`, `FuiToastTitle`, `FuiToastTitleAction`, `FuiToastTitleMedia`, `FuiToastTrigger`, `FuiToastContent`, `FuiToastIntent`, `FuiToastOffset`, `FuiToastOptions`, `FuiToastPoliteness`, `FuiToastPosition`, `FuiToastRef`, `FuiToastService`, `FuiToastStatus`, `FuiToastTemplateContext`, `FuiToastUpdate`, `FuiToaster` | `[fuiToastTitleMedia]`, `[fuiToastTitleAction]`, `[fuiToastBodySubtitle]`, `[fuiToastTrigger]`, `fui-toast`, `fui-toast-title`, `fui-toast-body`, `fui-toast-footer`, `fui-toaster`                                                                              | —                                                          |
| `/tooltip`     | `FuiPositioning`, `FuiTooltip`, `FuiTooltipAppearance`, `FuiTooltipRelationship`                                                                                                                                                                                                                                                                                                                               | `[fuiTooltip]`                                                                                                                                                                                                                                                   | —                                                          |
| `/popover`     | `FuiPositioning`, `FuiPopover`, `FuiPopoverAppearance`, `FuiPopoverSize`, `FuiPopoverSurface`, `FuiPopoverTrigger`                                                                                                                                                                                                                                                                                             | `ng-template[fuiPopoverSurface]`, `fui-popover`, `[fuiPopoverTrigger]`                                                                                                                                                                                                                  | —                                                          |
| `/dialog`      | `FuiDialog`, `FuiDialogActions`, `FuiDialogActionsPosition`, `FuiDialogBody`, `FuiDialogContent`, `FuiDialogOpenChange`, `FuiDialogOpenChangeType`, `FuiDialogSurface`, `FuiDialogTitle`, `FuiDialogTitleAction`, `FuiDialogTrigger`, `FuiDialogTriggerAction`, `FuiModalType`                                                                                                                                                                                   | `ng-template[fuiDialogSurface]`, `fui-dialog`, `fui-dialog-body`, `[fuiDialogTitleAction]`, `fui-dialog-title`, `fui-dialog-content`, `fui-dialog-actions`, `[fuiDialogTrigger]`                                                                                                        | —                                                          |
| `/drawer`      | `FuiDialogTrigger`, `FuiDrawer`, `FuiDrawerContent`, `FuiDrawerMountNode`, `FuiDrawerPosition`, `FuiDrawerSize`, `FuiDrawerType`, `FuiInlineDrawer`, `FuiOverlayDrawer`, `FuiDrawerBody`, `FuiDrawerFooter`, `FuiDrawerHeader`, `FuiDrawerHeaderAction`, `FuiDrawerHeaderNavigation`, `FuiDrawerHeaderTitle`                                                                                                                         | `fui-drawer-header`, `fui-drawer-header-navigation`, `[fuiDrawerHeaderAction]`, `fui-drawer-header-title`, `fui-drawer-body`, `fui-drawer-footer`, `ng-template[fuiDrawerContent]`, `fui-overlay-drawer`, `fui-inline-drawer`, `fui-drawer`                                             | —                                                          |
| `/breadcrumb`  | `FuiBreadcrumb`, `FuiBreadcrumbButton`, `FuiBreadcrumbDivider`, `FuiBreadcrumbFocusMode`, `FuiBreadcrumbItem`, `FuiBreadcrumbSize`                                                                                                                                                                                                                                                                             | `fui-breadcrumb`, `li[fuiBreadcrumbItem]`, `li[fuiBreadcrumbDivider]`, `a[fuiBreadcrumbButton]`, `button[fuiBreadcrumbButton]`                                                                                                                                                          | —                                                          |
| `/tabs`        | `FuiTab`, `FuiTabIcon`, `FuiTabList`, `FuiTabListAppearance`, `FuiTabListSize`                                                                                                                                                                                                                                                                                                                                 | `[fuiTabIcon]`, `fui-tab-list`, `button[fuiTab]`                                                                                                                                                                                                                                        | —                                                          |
| `/menu`            | `FuiPositioning`, `FuiCheckedValues`, `FuiMenu`, `FuiMenuPopover`, `FuiMenuSafeZone`, `FuiMenuTrigger`, `FuiMenuDivider`, `FuiMenuGroup`, `FuiMenuGroupHeader`, `FuiMenuItem`, `FuiMenuItemCheckbox`, `FuiMenuItemIcon`, `FuiMenuItemRadio`, `FuiMenuItemSecondaryContent`, `FuiMenuItemSwitch`, `FuiMenuList`, `FuiMenuSplitGroup`                                                                            | `[fuiMenuItemIcon]`, `[fuiMenuItemSecondaryContent]`, `fui-menu-list`, `fui-menu-item`, `a[fuiMenuItem]`, `fui-menu-item-checkbox`, `fui-menu-item-radio`, `fui-menu-item-switch`, `fui-menu-divider`, `fui-menu-group`, `fui-menu-group-header`, `fui-menu-split-group`, `ng-template[fuiMenuPopover]`, `fui-menu`, `[fuiMenuTrigger]` | —                                                          |
| `/search`          | `FuiSearchBox`, `FuiSearchBoxContentBefore`, `FuiSearchBoxContentAfter`, `FuiSearchBoxAppearance`, `FuiSearchBoxSize`                                                                                                                                                                                                                                                                                          | `fui-search-box`, `[fuiSearchBoxContentBefore]`, `[fuiSearchBoxContentAfter]`                                                                                                                                                                                                           | `FormValueControl<string>`                                 |
| `/infolabel`       | `FuiInfoLabel`, `FuiInfoButton`, `FuiInfoContent`, `FuiInfoButtonSize`                                                                                                                                                                                                                                                                                                                                         | `fui-info-label`, `fui-info-button`, `ng-template[fuiInfoContent]`                                                                                                                                                                                                                      | —                                                          |
| `/rating`          | `FuiRating`, `FuiRatingDisplay`, `FuiRatingItem`, `FuiRatingIconFilled`, `FuiRatingIconOutline`, `FuiRatingColor`, `FuiRatingSize`, `FuiRatingStep`, `FuiRatingItemLabelFn`                                                                                                                                                                                                                                    | `fui-rating`, `fui-rating-display`, `fui-rating-item`, `ng-template[fuiRatingIconFilled]`, `ng-template[fuiRatingIconOutline]`                                                                                                                                                          | `FormValueControl<number>`                                 |
| `/color-picker`    | `FuiColorPicker`, `FuiColorArea`, `FuiColorSlider`, `FuiAlphaSlider`, `FuiHsvColor`, `FuiHslColor`, `FuiColorChannel`, `FuiColorPickerShape`, `hexToHsv`, `hsvToHex`, `hsvToHsl`, `hsvToCssString`                                                                                                                                                                                                             | `fui-color-picker`, `fui-color-area`, `fui-color-slider`, `fui-alpha-slider`                                                                                                                                                                                                            | `FormValueControl<FuiHsvColor>`                            |
| `/swatch-picker`   | `FuiSwatchPicker`, `FuiSwatchPickerRow`, `FuiColorSwatch`, `FuiImageSwatch`, `FuiEmptySwatch`, `FuiSwatchPickerFocusMode`, `FuiSwatchPickerLayout`, `FuiSwatchShape`, `FuiSwatchSize`, `FuiSwatchSpacing`                                                                                                                                                                                                      | `fui-swatch-picker`, `fui-swatch-picker-row`, `button[fuiColorSwatch]`, `button[fuiImageSwatch]`, `button[fuiEmptySwatch]`                                                                                                                                                              | `FormValueControl<string>`                                 |
| `/tags`            | `FuiTag`, `FuiTagGroup`, `FuiInteractionTag`, `FuiInteractionTagPrimary`, `FuiInteractionTagSecondary`, `FuiTagIcon`, `FuiTagMedia`, `FuiTagSecondaryText`, `FuiTagAppearance`, `FuiTagShape`, `FuiTagSize`, `FuiTagGroupRole`                                                                                                                                                                                 | `fui-tag`, `fui-tag-group`, `fui-interaction-tag`, `button[fuiInteractionTagPrimary]`, `button[fuiInteractionTagSecondary]`, `[fuiTagIcon]`, `[fuiTagMedia]`, `[fuiTagSecondaryText]`                                                                                                   | —                                                          |
| `/tag-picker`      | `FuiTagPicker`, `FuiTagPickerControl`, `FuiTagPickerGroup`, `FuiTagPickerInput`, `FuiTagPickerButton`, `FuiTagPickerList`, `FuiTagPickerOption`, `FuiTagPickerOptionGroup`, `FuiTagPickerOptionMedia`, `FuiTagPickerOptionSecondaryContent`, `FuiTagPickerSecondaryAction`                                                                                                                                     | `fui-tag-picker`, `fui-tag-picker-control`, `fui-tag-picker-group`, `input[fuiTagPickerInput]`, `button[fuiTagPickerButton]`, `fui-tag-picker-list`, `fui-tag-picker-option`, `fui-tag-picker-option-group`                                                                             | `FormValueControl<readonly string[]>`                      |
| `/accordion`       | `FuiAccordion`, `FuiAccordionItem`, `FuiAccordionHeader`, `FuiAccordionPanel`, `FuiAccordionHeaderSize`, `FuiAccordionHeaderExpandIconPosition`, `FuiAccordionNavigation`, `FuiAccordionToggleEvent`                                                                                                                                                                                                           | `fui-accordion`, `fui-accordion-item`, `fui-accordion-header`, `fui-accordion-panel`                                                                                                                                                                                                    | —                                                          |
| `/carousel`        | `FuiCarousel`, `FuiCarouselViewport`, `FuiCarouselSlider`, `FuiCarouselCard`, `FuiCarouselNavContainer`, `FuiCarouselNav`, `FuiCarouselNavButton`, `FuiCarouselNavImageButton`, `FuiCarouselButton`, `FuiCarouselAutoplayButton`                                                                                                                                                                             | `fui-carousel`, `fui-carousel-viewport`, `fui-carousel-slider`, `fui-carousel-card`, `fui-carousel-nav-container`, `fui-carousel-nav`, `button[fuiCarouselNavButton]`, `button[fuiCarouselNavImageButton]`, `button[fuiCarouselButton]`, `button[fuiCarouselAutoplayButton]`              | —                                                          |
| `/teaching-popover`| `FuiTeachingPopover`, `FuiTeachingPopoverTrigger`, `FuiTeachingPopoverSurface`, `FuiTeachingPopoverHeader`, `FuiTeachingPopoverTitle`, `FuiTeachingPopoverBody`, `FuiTeachingPopoverFooter`, `FuiTeachingPopoverCarousel`, `FuiTeachingPopoverCarouselCard`, `FuiTeachingPopoverCarouselNav`, `FuiTeachingPopoverCarouselNavButton`, `FuiTeachingPopoverCarouselPageCount`, `FuiTeachingPopoverCarouselFooter`, `FuiTeachingPopoverCarouselFooterButton` | `fui-teaching-popover`, `[fuiTeachingPopoverTrigger]`, `ng-template[fuiTeachingPopoverSurface]`, `fui-teaching-popover-header`, `fui-teaching-popover-title`, `fui-teaching-popover-body`, `fui-teaching-popover-footer`, `fui-teaching-popover-carousel`, `fui-teaching-popover-carousel-card` | —                                                          |
| `/nav`             | `FuiNav`, `FuiNavDrawer`, `FuiNavDrawerHeader`, `FuiNavDrawerBody`, `FuiNavDrawerFooter`, `FuiNavItem`, `FuiNavCategory`, `FuiNavCategoryItem`, `FuiNavSubItemGroup`, `FuiNavSubItem`, `FuiNavSectionHeader`, `FuiNavDivider`, `FuiSplitNavItem`, `FuiAppItem`, `FuiAppItemStatic`, `FuiHamburger`                                                                                                           | `fui-nav`, `nav[fuiNav]`, `fui-nav-drawer`, `button[fuiNavItem]`, `a[fuiNavItem]`, `fui-nav-category`, `button[fuiNavCategoryItem]`, `fui-nav-sub-item-group`, `button[fuiNavSubItem]`, `a[fuiNavSubItem]`, `fui-split-nav-item`, `button[fuiHamburger]`                                  | —                                                          |
| `/toolbar`         | `FuiToolbar`, `FuiToolbarButton`, `FuiToolbarToggleButton`, `FuiToolbarRadioButton`, `FuiToolbarRadioGroup`, `FuiToolbarGroup`, `FuiToolbarDivider`                                                                                                                                                                                                                                                            | `fui-toolbar`, `button[fuiToolbarButton]`, `a[fuiToolbarButton]`, `button[fuiToolbarToggleButton]`, `button[fuiToolbarRadioButton]`, `fui-toolbar-radio-group`, `fui-toolbar-group`, `fui-toolbar-divider`                                                                              | —                                                          |
| `/overflow`        | `FuiOverflow`, `FuiOverflowItem`, `FuiOverflowDivider`, `FuiOverflowMenu`, `injectFuiOverflow`                                                                                                                                                                                                                                                                                                                 | `[fuiOverflow]`, `[fuiOverflowItem]`, `[fuiOverflowDivider]`, `[fuiOverflowMenu]`                                                                                                                                                                                                       | —                                                          |
| `/table`           | `FuiTable`, `FuiTableHeader`, `FuiTableBody`, `FuiTableRow`, `FuiTableHeaderCell`, `FuiTableCell`, `FuiTableCellLayout`, `FuiTableCellActions`, `FuiTableSelectionCell`, `FuiTableResizeHandle`, `FuiDataGrid`, `FuiDataGridHeader`, `FuiDataGridHeaderCell`, `FuiDataGridBody`, `FuiDataGridRow`, `FuiDataGridCell`, `FuiDataGridSelectionCell`                                                               | `table[fuiTable]`, `fui-table`, `fui-data-grid`, `fui-data-grid-header`, `fui-data-grid-header-cell`, `fui-data-grid-body`, `fui-data-grid-row`, `fui-data-grid-cell`, `fui-data-grid-selection-cell`, `fui-table-resize-handle`                                                        | —                                                          |
| `/tree`            | `FuiTree`, `FuiFlatTree`, `FuiTreeItem`, `FuiFlatTreeItem`, `FuiTreeItemLayout`, `FuiTreeItemPersonaLayout`, `createFuiHeadlessFlatTree`                                                                                                                                                                                                                                                                       | `fui-tree`, `fui-flat-tree`, `fui-tree-item`, `fui-flat-tree-item`, `fui-tree-item-layout`, `fui-tree-item-persona-layout`                                                                                                                                                              | —                                                          |
| `/list`            | `FuiList`, `FuiListItem`, `calculateFuiListRole`, `calculateFuiListItemRole`                                                                                                                                                                                                                                                                                                                                   | `ul[fuiList]`, `fui-list`, `li[fuiListItem]`, `fui-list-item`                                                                                                                                                                                                                           | —                                                          |
| `/calendar` | `FuiCalendar`, `FuiCalendarAnimationDirection`, `FuiCalendarGetMarkedDays`, `FuiCalendarStrings`, `FuiDateRangeType`, `FuiDayOfWeek`, `FuiDateFormatting`, date utilities | `fui-calendar` | `FormValueControl<Date \| null>` |
| `/datepicker` | `FuiDatePicker`, `FuiDatePickerStrings`, `FuiDatePickerValidationError`, `FuiDatePickerValidationResult` | `fui-datepicker` | `FormValueControl<Date \| null>` |
| `/timepicker` | `FuiTimePicker`, `FuiTimePickerHourCycle`, `FuiTimeSelectionData`, `FuiTimeOption` | `fui-timepicker` | `FormValueControl<Date \| null>` |
| `/core`            | `FUI_VERSION`                                                                                                                                                                                                                                                                                                                                                                                                  | —                                                                                                                                                                                                                                                                                       | —                                                          |

`/theme` also re-exports the following from `@fluentui/tokens`, so you do not need to install it yourself:

- Themes: `webLightTheme`, `webDarkTheme`, `teamsLightTheme`, `teamsDarkTheme`, `teamsHighContrastTheme`
- Theme factories: `createLightTheme`, `createDarkTheme`, `createTeamsDarkTheme`, `createHighContrastTheme`
- Tokens and types: `tokens`, `Theme`, `PartialTheme`, `BrandVariants`

## Signal Forms Integration

`<fui-input>`, `<fui-textarea>`, `<fui-search-box>`, `<fui-select>`, `<fui-dropdown>`, `<fui-combobox>`, `<fui-calendar>`, `<fui-datepicker>`, `<fui-timepicker>`, `<fui-listbox>`, `<fui-radio-group>`, `<fui-slider>`, `<fui-spin-button>`, `<fui-rating>`, `<fui-color-picker>`, `<fui-swatch-picker>`, `<fui-tag-picker>`, `<fui-switch>`, `<fui-checkbox>` bind directly with `[formField]` from `@angular/forms/signals`, and `<fui-field>` displays the label, required marker, and validation message:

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

## Key Features & Design Principles

- **Official Fluent 2 Design Tokens**: Uses `@fluentui/tokens` (`webLightTheme`, `webDarkTheme`, etc.) directly as CSS custom properties for accurate colors, typography, dark mode, and high-contrast support.
- **Angular-Native Implementation**: Built with Light DOM, Standalone Components, and Signals, tracking the appearance, accessibility, and enterprise component coverage of `@fluentui/react-components` v9 (including Dialog, Drawer, Toast, Table, DatePicker, and more).
- **First-Class Signal Forms Support**: Implements `FormValueControl` and `FormCheckboxControl` from `@angular/forms/signals` for type-safe form integration.
- **Zoneless & SSR Ready**: Designed for `provideZonelessChangeDetection()` and Angular SSR / Hydration out of the box.
- **Tree-Shakeable Entry Points**: Distributed with per-component secondary entry points (e.g., `@neko3cs/ngx-fluentui-angular/button`).

## Agent Skill (AI Coding Assistants)

An Agent Skill is included in [`skills/ngx-fluentui-angular/SKILL.md`](./skills/ngx-fluentui-angular/SKILL.md) so AI coding agents (Claude Code, Antigravity, Codex, Cursor, etc.) use the right `fui-*` / `[fui*]` selectors, secondary entry points, Signal Forms patterns, and Fluent 2 design tokens automatically:

```bash
npx skills add neko3cs/ngx-fluentui-angular
```

## Documentation & Roadmap

- Live Demo: [https://ngx-fluentui-angular.neko3cs.net/](https://ngx-fluentui-angular.neko3cs.net/)
- Architecture & ADRs: [docs/architecture.md](./docs/architecture.md) (Japanese)
- Testing Strategy: [docs/tests.md](./docs/tests.md) (Japanese)
- Component Parity Matrix & Roadmap: [docs/parity.md](./docs/parity.md) (Japanese)

## License

[MIT](./LICENSE)
