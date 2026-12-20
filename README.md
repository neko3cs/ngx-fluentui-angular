# ngx-fluentui-angular

English | [日本語](./README.ja.md)

> **Status (Work in Progress):** This project is currently in pre-alpha (preparing for `v0.1.0` MVP). APIs, package structure, and documentation are under active development and subject to breaking changes.

> **Note:** This is an unofficial community project and is not affiliated with, endorsed by, or sponsored by Microsoft or Google.

An Angular-native UI component library (`@neko3cs/ngx-fluentui-angular`) following Microsoft's **Fluent 2 Design System (`@fluentui/react-components` v9)**.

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
