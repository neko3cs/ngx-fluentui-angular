# ngx-fluentui-angular

[English](./README.md) | 日本語

> **Status (Work in Progress):** 本プロジェクトは現在開発中（Pre-alpha / `v0.1.0` MVP 準備中）です。API・パッケージ構成・ドキュメントは予告なく変更される可能性があります。

> **Note:** 本プロジェクトは非公式のコミュニティプロジェクトであり、Microsoft または Google と提携・承認・後援関係にはありません。

Microsoft の **Fluent 2 Design System（`@fluentui/react-components` v9）** に準拠した、Angular ネイティブ実装の UI コンポーネントライブラリ（`@neko3cs/ngx-fluentui-angular`）です。

## 特徴（設計方針）

- **Fluent 2 公式デザイントークン採用**: `@fluentui/tokens`（`webLightTheme`, `webDarkTheme` 等）をそのまま利用し、Fluent 2 の配色・タイポグラフィ・ダークモード・ハイコントラストを忠実に再現
- **Angular ネイティブ実装**: Light DOM・Standalone Components・Signals ベースで構築し、`@fluentui/react-components` v9 の見た目・アクセシビリティ・業務アプリ向けコンポーネント群（Dialog, Drawer, Toast, Table, DatePicker 等）を追従
- **Signal Forms 第一級サポート**: `@angular/forms/signals` の `FormValueControl` / `FormCheckboxControl` による型安全なフォーム連携
- **Zoneless & SSR 対応**: `provideZonelessChangeDetection()` および Angular SSR / Hydration を標準サポート
- **Tree-shaking 最適化**: コンポーネントごとのセカンダリエントリーポイント（`@neko3cs/ngx-fluentui-angular/button` 等）を提供

## ドキュメント・ロードマップ

- ライブデモ: [https://neko3cs.github.io/ngx-fluentui-angular/](https://neko3cs.github.io/ngx-fluentui-angular/)
- アーキテクチャ・ADR: [docs/architecture.md](./docs/architecture.md)
- テスト方針: [docs/tests.md](./docs/tests.md)
- 開発要件・ロードマップ: [Issue #1](https://github.com/neko3cs/ngx-fluentui-angular/issues/1)

## ライセンス

[MIT](./LICENSE)
