# Setup, Theming, and Tokens (`/theme`, `/core`)

## Entry Points

| Entry point | Key exports | Selectors |
| --- | --- | --- |
| `@neko3cs/ngx-fluentui-angular/theme` | `provideFluentTheme`, `FluentThemeService`, `FluentProvider`, `FluentOverlayTheme`, `bindFluentOverlayTheme`, `FLUENT_THEME_SCOPE`, `FLUENT_SUBTREE_THEME`, `createThemeStyleRules`, `getThemeScopeId`, `themeToCssVariables`, plus re-exports from `@fluentui/tokens` (`webLightTheme`, `webDarkTheme`, `teamsLightTheme`, `teamsDarkTheme`, `teamsHighContrastTheme`, `createLightTheme`, `createDarkTheme`, `createTeamsDarkTheme`, `createHighContrastTheme`, `tokens`, `Theme`, `PartialTheme`, `BrandVariants`) | `fui-fluent-provider`, `[fuiFluentProvider]`, `[fuiOverlayTheme]` |
| `@neko3cs/ngx-fluentui-angular/core` | `FUI_VERSION`, `FuiPositioning` | — |

## Installation

Requires Angular `^22.3.0`, `@angular/cdk` `^22.3.0`, and `@angular/aria` `^22.3.0`. Prefer the Angular schematic:

```bash
ng add @neko3cs/ngx-fluentui-angular
# Optional flags: --project <name> --theme webDarkTheme --skip-theme
```

Manual setup:

```bash
npm install @neko3cs/ngx-fluentui-angular @angular/cdk @angular/aria
```

Note: `@fluentui/tokens` is a direct dependency of `@neko3cs/ngx-fluentui-angular` and is re-exported from `/theme`, so consumers do not need to install it separately.

## Global Theme Registration & Dark Mode

```ts
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideFluentTheme, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';

export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection(), provideFluentTheme(webLightTheme)],
};
```

`provideFluentTheme()` emits CSS custom properties onto `:root`, but does **not** style `<body>` automatically. Wrap your root template in `<fui-fluent-provider>` (or set `background-color: var(--colorNeutralBackground1); color: var(--colorNeutralForeground1);` on `body`) so switching to `webDarkTheme` updates page background and text colors:

```html
<fui-fluent-provider>
  <router-outlet />
</fui-fluent-provider>
```

## Runtime Theme Switching

```ts
import { Component, inject } from '@angular/core';
import { FluentThemeService, webDarkTheme, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';

@Component({ /* ... */ })
export class ThemeSwitcher {
  private readonly theme = inject(FluentThemeService);

  setDark(): void {
    this.theme.setTheme(webDarkTheme);
  }

  setLight(): void {
    this.theme.setTheme(webLightTheme);
  }
}
```

## Subtree Theme & RTL (`<fui-fluent-provider>`)

Nested `<fui-fluent-provider>` overrides accumulate with ancestor themes and provide `@angular/cdk/bidi` `Directionality`:

```html
<fui-fluent-provider [theme]="darkTheme" dir="rtl">
  <!-- All descendants and built-in overlays inherit darkTheme + dir="rtl" -->
</fui-fluent-provider>
```

Do **not** combine CDK's `[dir]` directive (`BidiModule`) on the same element as `<fui-fluent-provider>`.

## Custom CDK Overlays (`[fuiOverlayTheme]` / `bindFluentOverlayTheme`)

Built-in library overlays (`FuiDialog`, `FuiDrawer`, `FuiPopover`, `FuiTeachingPopover`, `FuiMenu`, `FuiTooltip`, `FuiDropdown`, `FuiCombobox`, `FuiDatePicker`, `FuiTimePicker`, `FuiTagPicker`) already propagate subtree theme and `dir`. For custom `cdkConnectedOverlay` instances:

```html
<ng-template
  cdkConnectedOverlay
  fuiOverlayTheme
  [cdkConnectedOverlayOrigin]="origin"
  [cdkConnectedOverlayOpen]="open()"
>
  <div class="my-popup">Content</div>
</ng-template>
```

For imperative `OverlayRef` created with `Overlay.create()` / `createOverlayRef()`:

```ts
const unbind = bindFluentOverlayTheme(overlayRef, this.injector);
```

## Fluent 2 Design Tokens (CSS Custom Properties)

Always style custom app layouts with CSS variables emitted by the theme rather than hardcoded hex/px values:

- **Backgrounds**: `var(--colorNeutralBackground1)`, `var(--colorNeutralBackground2)`, `var(--colorNeutralBackground3)`, `var(--colorBrandBackground)`, `var(--colorSubtleBackgroundHover)`
- **Foregrounds**: `var(--colorNeutralForeground1)`, `var(--colorNeutralForeground2)`, `var(--colorNeutralForeground3)`, `var(--colorNeutralForegroundDisabled)`, `var(--colorBrandForeground1)`
- **Strokes**: `var(--colorNeutralStroke1)`, `var(--colorNeutralStroke2)`, `var(--colorNeutralStrokeAccessible)`, `var(--colorStrokeFocus2)`
- **Spacing**: `var(--spacingHorizontalXS)` .. `var(--spacingHorizontalXXL)`, `var(--spacingVerticalXS)` .. `var(--spacingVerticalXXL)`
- **Typography**: `var(--fontFamilyBase)`, `var(--fontSizeBase200)` .. `var(--fontSizeHero1000)`, `var(--fontWeightRegular)`, `var(--fontWeightSemibold)`
- **Radii & Shadows**: `var(--borderRadiusSmall)`, `var(--borderRadiusMedium)`, `var(--borderRadiusLarge)`, `var(--borderRadiusCircular)`, `var(--shadow4)`, `var(--shadow8)`, `var(--shadow16)`
- **Motion**: `var(--durationFast)`, `var(--durationNormal)`, `var(--durationSlower)`, `var(--curveEasyEase)`, `var(--curveDecelerateMax)`
