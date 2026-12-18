# ADR-003: `@angular/cdk` / `@angular/aria` の活用方針と Fluent 2 挙動の優先順位

* **ステータス**: Accepted
* **日付**: 2026-12-19
* **関連 Issue**: [#1](https://github.com/neko3cs/ngx-fluentui-angular/issues/1)

## コンテキスト

UI コンポーネントを Angular ネイティブで実装する場合、オーバーレイ配置・フォーカストラップ・キーボード操作・ARIA 属性管理をすべてゼロから書くと、アクセシビリティ上の不具合やエッジケースの保守負担が大きくなる。

一方で、`@angular/aria` が実装する標準 WAI-ARIA APG パターンと、`@fluentui/react-components`（v9）固有のインタラクション仕様（例: `disabledFocusable`、サブメニューの開閉遅延、一部フォーカス制御）が完全に一致しないケースも想定される。

## 決定

1. **挙動の「正」は `@fluentui/react-components`（v9）の仕様に置く。**
2. **内部実装の土台として `@angular/cdk` と `@angular/aria` を積極的に活用する。**
   * `@angular/cdk`: Overlay（Dropdown / Popover / Tooltip / Menu の配置）、Dialog、FocusTrap / A11y、Table 等
   * `@angular/aria`: Accordion / Listbox / Combobox / Menu / Tabs / Toolbar / Tree / Grid のうち、Fluent 2 仕様と整合するパターン
3. **Fluent 2 固有の挙動と `@angular/aria` / `@angular/cdk` が衝突する場合は、公開 API を保ったまま該当コンポーネントのみ自前ロジックで React v9 の挙動を再現する。**

## 理由

* 標準的な WAI-ARIA 挙動（矢印キー移動、`aria-expanded` / `aria-selected`、roving `tabindex` 等）やオーバーレイのビューポート衝突回避は、Angular 公式パッケージに委譲する方が品質と保守性が高い。
* 公開 API を Fluent 2 準拠で抽象化しておけば、内部で `@angular/aria` を使うか自前実装に切り替えるかはコンポーネント単位で後から破壊的変更なしに差し替えられる。

## トレードオフ・影響

* **メリット**: 開発速度とアクセシビリティ品質を両立しつつ、React v9 との挙動差異が出た際も逃げ道を確保できる。
* **デメリット**: `@angular/cdk` および `@angular/aria` が `peerDependencies`（または依存）に加わる。またコンポーネントごとに React v9 の仕様との差分をテストで確認する必要がある。
