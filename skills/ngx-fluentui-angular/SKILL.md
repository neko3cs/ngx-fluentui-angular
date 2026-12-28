---
name: ngx-fluentui-angular
description: Build and maintain Angular 22+ applications using @neko3cs/ngx-fluentui-angular (Angular-native Fluent 2 UI library tracking @fluentui/react-components v9). Use whenever a project depends on @neko3cs/ngx-fluentui-angular, or when the user asks to add, style, or integrate Fluent 2 / Fluent UI components (fui-*, [fui*]), Signal Forms with FuiField, FluentThemeService / FluentProvider theming, or Fluent 2 design tokens in Angular.
license: MIT
---

# ngx-fluentui-angular

Guide for writing idiomatic, accurate Angular code with **`@neko3cs/ngx-fluentui-angular`** (an unofficial Angular-native Light DOM implementation of Microsoft's Fluent 2 Design System tracking `@fluentui/react-components` v9).

## Quick Orientation

- **Target stack**: Angular 22+ (Standalone Components, Signals, Zoneless `provideZonelessChangeDetection()`, SSR / Hydration / Prerendering), `@angular/cdk` `^22.3.0`, `@angular/aria` `^22.3.0`, `@fluentui/tokens`.
- **Selector prefix**: Always **`fui-`** for elements (`<fui-input>`, `<fui-card>`) and **`fui`** for attribute directives/components (`<button fuiButton>`, `<a fuiLink>`, `[fuiTooltip]`). **Never** use `@fluentui/web-components` `fluent-*` tags.
- **Imports**: Import from per-component secondary entry points for tree-shaking (e.g. `@neko3cs/ngx-fluentui-angular/button`, `@neko3cs/ngx-fluentui-angular/theme`). Root `@neko3cs/ngx-fluentui-angular` also re-exports all public symbols.
- **Forms**: All form controls implement `@angular/forms/signals` (`FormValueControl<T>` or `FormCheckboxControl`) and also support standalone two-way bindings (`[(value)]` / `[(checked)]`). Wrap them in `<fui-field>` for labels, hints, required markers, and validation messages.
- **Styling & tokens**: Never hardcode colors, spacing, typography, border radius, or shadows. Use `@fluentui/tokens` CSS custom properties (`var(--colorNeutralBackground1)`, `var(--spacingHorizontalM)`, `var(--borderRadiusMedium)`, etc.) provided by `provideFluentTheme()` / `<fui-fluent-provider>`.

## React v9 → Angular API Translation Rules

Do not literally translate React v9 JSX props, slots, or hooks:

| React v9 (`@fluentui/react-components`) | Angular (`@neko3cs/ngx-fluentui-angular`) |
| --- | --- |
| Read-only props | Signal `input()` (boolean inputs use `booleanAttribute`, so bare attributes like `disabled`, `primary`, `clearable` work) |
| Controlled / uncontrolled `value`, `checked`, `open`, `visible` | `model()` — use two-way `[(value)]`, `[(checked)]`, `[(open)]`, `[(fuiTooltipVisible)]` or `[formField]` |
| Callback props (`onChange`, `onOpenChange`) | `output()` — e.g. `(selectDate)`, `(beforeOpenChange)`, `(queryChange)` |
| Named slots (`icon`, `contentBefore`, `contentAfter`) | `<ng-content>` with marker directives — e.g. `[fuiButtonIcon]`, `[fuiInputContentBefore]`, `[fuiCardHeaderAction]` |
| Overlay surfaces (`DialogSurface`, `PopoverSurface`, `MenuPopover`, `DrawerBody`) | Lazy `<ng-template>` directives — `ng-template[fuiDialogSurface]`, `ng-template[fuiPopoverSurface]`, `ng-template[fuiMenuPopover]`, `ng-template[fuiDrawerContent]` |
| `useToastController` | `FuiToastService` (`inject(FuiToastService)`) |
| `useOverflowMenu` / `useOverflowVisibility` | `[fuiOverflowMenu]`, `#ov="fuiOverflow"`, `injectFuiOverflow()` |
| `useHeadlessFlatTree` | `createFuiHeadlessFlatTree()` |
| `Caption1` / `Body1` / `Title1` / `Display` components | `<span fuiText preset="title1">` (single `FuiText` directive with `preset`) |
| Canceling `onOpenChange` | `(beforeOpenChange)="event.preventDefault()"` on `FuiDialog` / `FuiDrawer` |

## Standard Setup Pattern

```bash
ng add @neko3cs/ngx-fluentui-angular
```

Registers `provideFluentTheme(webLightTheme)` in `app.config.ts`:

```ts
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideFluentTheme, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';

export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection(), provideFluentTheme(webLightTheme)],
};
```

## Standard Signal Forms + Field Pattern

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-contact-form',
  imports: [FormField, FuiButton, FuiField, FuiInput],
  template: `
    <form (submit)="$event.preventDefault(); submit()">
      <fui-field
        label="Email"
        [required]="f.email().required()"
        [validationState]="f.email().touched() && f.email().invalid() ? 'error' : 'none'"
        [validationMessage]="
          f.email().touched() && f.email().invalid() ? f.email().errors()[0]?.message : undefined
        "
      >
        <fui-input [formField]="f.email" type="email" />
      </fui-field>
      <button fuiButton type="submit" appearance="primary">Send</button>
    </form>
  `,
})
export class ContactForm {
  protected readonly model = signal({ email: '' });
  protected readonly f = form(this.model, (p) => {
    required(p.email, { message: 'Email is required.' });
    email(p.email, { message: 'Enter a valid email.' });
  });

  protected submit(): void {
    if (!this.f().valid()) this.f().markAsTouched();
  }
}
```

## Common Pitfalls & Anti-Patterns

- **Confusing with Web Components**: Never write `<fluent-button>` or import `@fluentui/web-components`. Use `<button fuiButton>` from `@neko3cs/ngx-fluentui-angular/button`.
- **Forgetting `type="button"` on `<button fuiButton>`**: Native `<button>` defaults to `type="submit"` inside forms; `FuiButton` intentionally does not override `type`. Always add `type="button"` unless submitting a form.
- **Missing `iconOnly` on icon-only buttons**: Unlike React v9, Angular does not inspect children to infer compact square sizing. Always add `iconOnly` (and `aria-label` or `fuiTooltipRelationship="label"`).
- **Missing `ng-template` on overlay surfaces**: `FuiDialog`, `FuiDrawer`, `FuiPopover`, `FuiTeachingPopover`, and `FuiMenu` require `<ng-template fuiDialogSurface>` / `<ng-template fuiDrawerContent>` / `<ng-template fuiPopoverSurface>` / `<ng-template fuiMenuPopover>` so content mounts lazily inside the CDK overlay.
- **Forgetting `fuiTooltip` input prefix**: All inputs on `[fuiTooltip]` are prefixed (`fuiTooltip`, `fuiTooltipRelationship`, `fuiTooltipAppearance`, `fuiTooltipPositioning`, `fuiTooltipWithArrow`, `fuiTooltipVisible`, `fuiTooltipShowDelay`, `fuiTooltipHideDelay`). Both `fuiTooltip` and `fuiTooltipRelationship` are required.
- **Omitting `fuiOverlayTheme` on custom CDK overlays**: CDK overlays render under `<body>`. Add `fuiOverlayTheme` on `cdkConnectedOverlay` (or call `bindFluentOverlayTheme(overlayRef, injector)`) so subtree `<fui-fluent-provider>` themes and `dir="rtl"` propagate.
- **Applying CDK `dir` and `<fui-fluent-provider dir="...">` together**: `<fui-fluent-provider>` already provides `Directionality`; do not also attach `@angular/cdk/bidi`'s `Dir` directive to the same element.
- **Hardcoding colors or spacing**: Always use Fluent 2 CSS custom properties (`var(--colorNeutralForeground1)`, `var(--colorBrandBackground)`, `var(--spacingVerticalS)`, etc.) so Dark and High Contrast themes work automatically.
- **Explicit `interactive` on `<fui-card>`**: Angular cannot infer interactivity from `(click)` bindings; set `interactive` explicitly on clickable cards.

## Detailed Reference Index

Read only the reference file(s) needed for the current task:

- **[references/setup-and-theming.md](references/setup-and-theming.md)** — Installation (`ng add` / manual), `provideFluentTheme()`, `FluentThemeService`, `<fui-fluent-provider>`, `[fuiOverlayTheme]`, re-exported `@fluentui/tokens`, and CSS variable conventions (`/theme`, `/core`).
- **[references/forms.md](references/forms.md)** — Signal Forms integration and all form/picker entry points (`/field`, `/label`, `/input`, `/textarea`, `/checkbox`, `/switch`, `/radio`, `/slider`, `/spinbutton`, `/select`, `/dropdown`, `/combobox`, `/search`, `/infolabel`, `/rating`, `/color-picker`, `/swatch-picker`, `/tag-picker`, `/calendar`, `/datepicker`, `/timepicker`).
- **[references/overlays-and-notifications.md](references/overlays-and-notifications.md)** — Dialog, Drawer, Popover, TeachingPopover, Tooltip, Toast, and MessageBar (`/message-bar`, `/toast`, `/tooltip`, `/popover`, `/dialog`, `/drawer`, `/teaching-popover`).
- **[references/navigation-and-data.md](references/navigation-and-data.md)** — Buttons, Links, Breadcrumb, Tabs, Menu, Nav, Toolbar, Overflow, Table/DataGrid, Tree/FlatTree, and List (`/button`, `/link`, `/breadcrumb`, `/tabs`, `/menu`, `/nav`, `/toolbar`, `/overflow`, `/table`, `/tree`, `/list`).
- **[references/display-and-surfaces.md](references/display-and-surfaces.md)** — Text, Divider, Badge, Avatar, Persona, Image, Card, Spinner, ProgressBar, Skeleton, Tags, Accordion, and Carousel (`/text`, `/divider`, `/badge`, `/avatar`, `/persona`, `/image`, `/card`, `/spinner`, `/progress`, `/skeleton`, `/tags`, `/accordion`, `/carousel`).
