# AGENTS.md

## Commands

Run `npm run build:lib` alone before `npm run typecheck`, `npm run test:lib` (after editing another entry point such as `core/`), `npm run test:demo`, or `npm run build:demo` (`tsconfig.json` maps `@neko3cs/ngx-fluentui-angular/*` to `dist/ngx-fluentui-angular/*`, and running `build:lib` concurrently with tests causes test failures).

- `npm run build:lib` — Build `@neko3cs/ngx-fluentui-angular` and all secondary entry points.
- `npm run build:demo` — Build `projects/demo` including SSR / Prerendering.
- `npm test` — Run Vitest unit tests (`test:lib`, `test:schematics` and `test:demo`, non-watch). Both `test:lib` (for cross-entry-point imports) and `test:schematics` read from `dist/`, so rerun `npm run build:lib` after editing shared entry points or `schematics/`.
- `npm run typecheck` — Run `tsc --noEmit` across library and demo configs, and `ngc --noEmit` for Storybook.
- `npm run format` / `npm run format:check` — Format or check project files, workspace JSON and workflow YAML with Oxfmt. Keep the `angular-html` association for templates such as `button.html`.
- `npm run lint` — Run Oxlint on TypeScript under `projects/`. Warnings fail CI. CSS and HTML are formatted only.
- `npm start` — Start the `demo` dev server (`ng serve demo`).
- `npm run storybook` / `npm run build:storybook` — Run or build the Storybook documentation site (Concepts guides, component stories, and side-by-side React v9 comparison in `projects/storybook`, see `docs/tests.md`). Uses library sources, so `build:lib` is not needed.

## Key References

When code diverges from `docs/`, treat `docs/` as authoritative and handle the mismatch as a code defect.

- `docs/architecture.md` — Overall architecture, secondary entry points, React v9 → Angular API translation rules, and ADR index.
- `docs/parity.md` — Component parity matrix against `@fluentui/react-components` v9. Update the status here when adding or extending a component.
- `docs/tests.md` — Testing strategy (Zoneless, Signal Forms, ARIA/keyboard, SSR) and PR completion criteria.
- `docs/adr/` — Accepted Architecture Decision Records (`ADR-001` through `ADR-004`).

## What This Project Is (and Is Not)

- **Do not propose wrapping `@fluentui/web-components` or a hybrid Shadow DOM + Light DOM approach.** We chose Angular-native Light DOM tracking `@fluentui/react-components` v9 (`ADR-001`) because `@fluentui/web-components` v3 lacks key enterprise components (Table/DataGrid, Drawer, Toast, DatePicker, Breadcrumb) and mixing Shadow DOM / Light DOM breaks styling and SSR consistency.
- **Do not implement `ControlValueAccessor` alongside Signal Forms (`FormValueControl` / `FormCheckboxControl`) on the same class.** Signal Forms is the primary form interface (`ADR-002`).
- **Do not introduce `dev-process-kit` `requirements.md` or `docs/scenarios/`.** This library intentionally maintains only `docs/architecture.md`, `docs/parity.md`, `docs/adr/`, and `docs/tests.md`.

## Implicit Constraints

- **Fluent 2 behavior takes precedence over `@angular/aria` defaults:** When `@angular/aria` conflicts with `@fluentui/react-components` v9 behavior (e.g., `disabledFocusable`, specific overlay/focus rules), implement custom logic internally while preserving the Fluent 2 public API (`ADR-003`).
- **Secondary entry points (Angular 22 / `@angular/build:library`):** Declare secondary entry points in `projects/ngx-fluentui-angular/package.json` under `"exports"` (do not add legacy `ng-package.json` files).
- **Separate component files:** Keep template, styles, logic and tests in `<name>.html` / `.css` / `.ts` / `.spec.ts`. Do not use inline `template` / `styles`, except for test host components in specs (`docs/architecture.md`).
- **Documentation language override:** Keep `README.md` in **English** for international users and maintain the Japanese version in `README.ja.md` (keep both in sync when updating README content).
- **Do not pass `ngTemplateOutletInjector` on projected dialog templates:** `R3Injector` breaks Angular's `@Host()` boundary (causing `[(ngModel)]` / `[formGroup]` errors inside parent forms) and skips intermediate `FluentProvider` `dir` scopes. Provide surface tokens on the `ng-template` directive instead (see `dialog/src/dialog.spec.ts`, `30d530a`).
- **Use `afterRenderEffect()` when reading `input.required()` on dynamic `@for` children:** Component `effect()` runs before required inputs are initialized and throws `NG0950` (see `dropdown/src/dropdown.spec.ts`, `c5eea0a`).
- **CDK `FlexibleConnectedPositionStrategy` (`@angular/cdk` 22):** `minHeight: 0` is ignored by CDK (`getPixelValue`), while large values stretch short popups and clip them in short viewports; use `1` and re-run `scrollIntoView()` on `(positionChange)` after CDK shrinks the pane (see `dropdown/src/dropdown.spec.ts`, `462a79d`).
- **Pointer listeners on popup/menu items:** Do not use Angular host `(mousemove)` bindings (they trigger change detection per pixel; use native `addEventListener` + `DestroyRef`), and do not move active/focus state on `mouseenter` because stationary pointers fire it when popups open or scroll (see `menu/src/menu-list.ts`, `dropdown/src/option.ts`, `30d530a`).

## Distribution / Operational Policy

- **Scoped package name:** Always use `@neko3cs/ngx-fluentui-angular` for the npm package (never unscoped `fluentui-angular`) to clearly indicate an unofficial community package.
- **Trademark compliance:** Keep the Microsoft / Google non-affiliation disclaimer in `README.md` and `README.ja.md`. Do not include or modify official Microsoft or Google logos.
