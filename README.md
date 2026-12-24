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

> **Status:** `v0.1.0` MVP. The first release covers the theme provider plus Button, Field, Input, Checkbox, and Dropdown. APIs may still change before `v1.0.0`, and additional components are tracked in [Issue #1](https://github.com/neko3cs/ngx-fluentui-angular/issues/1).

> **Note:** This is an unofficial community project and is not affiliated with, endorsed by, or sponsored by Microsoft or Google.

An Angular-native UI component library (`@neko3cs/ngx-fluentui-angular`) following Microsoft's **Fluent 2 Design System (`@fluentui/react-components` v9)**.

[Live Demo](https://neko3cs.github.io/ngx-fluentui-angular/) | [npm Package](https://www.npmjs.com/package/@neko3cs/ngx-fluentui-angular)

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

## Components & Secondary Entry Points (v0.1.0)

Import from the secondary entry points below. The root entry point `@neko3cs/ngx-fluentui-angular` re-exports all of them.

| Entry point | Public symbols                                                                                                                                                                                                                                         | Selectors                                                                                                                        | Signal Forms                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `/theme`    | `provideFluentTheme`, `FluentThemeService`, `FluentProvider`, `FluentOverlayTheme`, `bindFluentOverlayTheme`, `FLUENT_THEME_SCOPE`, `FLUENT_SUBTREE_THEME`, `createThemeStyleRules`, `getThemeScopeId`, `themeToCssVariables`                          | `fui-fluent-provider`, `[fuiFluentProvider]`, `[fuiOverlayTheme]`                                                                | —                                                  |
| `/button`   | `FuiButton`, `FuiButtonIcon`, `FuiButtonAppearance`, `FuiButtonIconPosition`, `FuiButtonShape`, `FuiButtonSize`                                                                                                                                        | `button[fuiButton]`, `a[fuiButton]`, `[fuiButtonIcon]`                                                                           | —                                                  |
| `/field`    | `FuiField`, `FuiFieldLabel`, `FuiFieldHint`, `FuiFieldValidationMessage`, `FuiFieldValidationIcon`, `FuiFieldControl`, `FUI_FIELD_CONTEXT`, `FuiFieldContext`, `FuiFieldOrientation`, `FuiFieldSize`, `FuiFieldValidationState`, `FuiAriaInvalidValue` | `fui-field`, `[fuiFieldControl]`, `[fuiFieldLabel]`, `[fuiFieldHint]`, `[fuiFieldValidationMessage]`, `[fuiFieldValidationIcon]` | — (wraps controls; works with `[formField]` state) |
| `/input`    | `FuiInput`, `FuiInputContentBefore`, `FuiInputContentAfter`, `FuiInputAppearance`, `FuiInputSize`                                                                                                                                                      | `fui-input`, `[fuiInputContentBefore]`, `[fuiInputContentAfter]`                                                                 | `FormValueControl<string>`                         |
| `/checkbox` | `FuiCheckbox`, `FuiCheckboxLabelPosition`, `FuiCheckboxShape`, `FuiCheckboxSize`                                                                                                                                                                       | `fui-checkbox`                                                                                                                   | `FormCheckboxControl`                              |
| `/dropdown` | `FuiDropdown`, `FuiOption`, `FuiDropdownAppearance`, `FuiDropdownSize`                                                                                                                                                                                 | `fui-dropdown`, `fui-option`                                                                                                     | `FormValueControl<string>`                         |
| `/core`     | `FUI_VERSION`                                                                                                                                                                                                                                          | —                                                                                                                                | —                                                  |

`/theme` also re-exports the following from `@fluentui/tokens`, so you do not need to install it yourself:

- Themes: `webLightTheme`, `webDarkTheme`, `teamsLightTheme`, `teamsDarkTheme`, `teamsHighContrastTheme`
- Theme factories: `createLightTheme`, `createDarkTheme`, `createTeamsDarkTheme`, `createHighContrastTheme`
- Tokens and types: `tokens`, `Theme`, `PartialTheme`, `BrandVariants`

## Signal Forms Integration

`<fui-input>`, `<fui-dropdown>`, and `<fui-checkbox>` bind directly with `[formField]` from `@angular/forms/signals`, and `<fui-field>` displays the label, required marker, and validation message:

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

## Documentation & Roadmap

- Live Demo: [https://neko3cs.github.io/ngx-fluentui-angular/](https://neko3cs.github.io/ngx-fluentui-angular/)
- Architecture & ADRs: [docs/architecture.md](./docs/architecture.md) (Japanese)
- Testing Strategy: [docs/tests.md](./docs/tests.md) (Japanese)
- Requirements & Roadmap: [Issue #1](https://github.com/neko3cs/ngx-fluentui-angular/issues/1)

## License

[MIT](./LICENSE)
