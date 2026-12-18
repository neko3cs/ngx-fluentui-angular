# ADR-001: `@fluentui/react-components` v9 準拠の Angular ネイティブ実装を採用する

* **ステータス**: Accepted
* **日付**: 2026-12-19
* **関連 Issue**: [#1](https://github.com/neko3cs/ngx-fluentui-angular/issues/1)

## コンテキスト

Angular 向けに Fluent 2 Design System の UI コンポーネントライブラリを構築するにあたり、以下の 3 案を比較検討した。

1. **`@fluentui/web-components`（v3）の薄いラッパー方式**
2. **ハイブリッド方式**（Web Components ラッパー ＋ 不足部品のみ Angular ネイティブ実装）
3. **`@fluentui/react-components`（v9）を仕様の正とする Angular ネイティブ実装**

## 決定

**案 3（`@fluentui/react-components` v9 準拠の Angular ネイティブ実装）を採用する。**

## 理由

1. **業務アプリケーションで必須のコンポーネント網羅性**
   `@fluentui/web-components` v3 は基本部品中心であり、Windows 向け業務アプリで頻出する `Table / DataGrid`・`Drawer`・`Toast`・`DatePicker`・`Breadcrumb`・`Popover`・`Skeleton` 等が未収録または限定的である。デザインシステムを導入する目的は「利用者が CSS を書かずに画面を構築できること」であり、主要部品が欠けるとライブラリとしての実用性が大きく下がる。
2. **公式デザイントークンの共有による高い再現性**
   `@fluentui/react-components` v9 と同じ `@fluentui/tokens` をそのまま利用できるため、色・タイポグラフィ・スペーシング・ダークモード・ハイコントラストの定義を独自に維持する必要がない。
3. **Shadow DOM 混在の回避と Angular との一体感**
   ハイブリッド方式では Shadow DOM（`::part()` 等）と Light DOM（通常 CSS）が混在し、スタイルカスタマイズ・SSR Hydration・フォームイベントの扱いに一貫性が失われる。Angular ネイティブ（Light DOM）に統一することで、Signals・Signal Forms・Zoneless・SSR・`ng-content` を制約なく活用できる。
4. **既存コミュニティ実装との差別化**
   既存の Angular ネイティブ実装である `ngx-fluent-design` は Fluent 1 世代ベース・独自 SCSS パレット・基本部品中心であるため、Fluent 2（React v9）＋ `@fluentui/tokens` ＋ Signal Forms という構成で明確な差別化ができる。

## トレードオフ・影響

* **メリット**: コンポーネント網羅性に上限がなく、CSS カスタマイズ・SSR・フォーム連携の一貫性が高い。
* **デメリット**: `Button` や `Input` を含む基本部品からスタイル・テンプレートを自前で実装・保守する必要があるため、初期立ち上げコストが増える。これを抑えるため、v0.1.0 ではコア 6 モジュールに絞って段階的に拡充し、`@angular/cdk` / `@angular/aria` を基盤として活用する。
