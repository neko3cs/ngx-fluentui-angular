# ADR-004: `@fluentui/tokens` による CSS 変数展開と SSR 安全なテーマ提供

* **ステータス**: Accepted
* **日付**: 2026-12-19
* **関連 Issue**: [#1](https://github.com/neko3cs/ngx-fluentui-angular/issues/1)

## コンテキスト

`@fluentui/react-components`（v9）は `@fluentui/tokens` が提供するテーマオブジェクト（`webLightTheme`, `webDarkTheme`, `teamsLightTheme`, `teamsDarkTheme` 等）を CSS カスタムプロパティ（`--colorNeutralBackground1` 等）として適用する設計になっている。

Angular アプリケーションでは、アプリ全体へのテーマ適用、実行時の動的ダークモード切替、特定 DOM サブツリーへのテーマ上書き、および Angular SSR / Prerendering での安全な動作が求められる。

## 決定

1. **デザイントークンの正本として `@fluentui/tokens` を直接採用する。**
2. **テーマ適用は CSS カスタムプロパティ（`--<tokenName>`）として展開し、すべてのコンポーネントスタイルは `var(--<tokenName>)` 経由で参照する。**
3. **Angular DI と Signals によるテーマ API を `/theme` エントリーポイントから提供する。**
   * アプリ全体の初期テーマ設定: `provideFluentTheme(webLightTheme)`
   * 動的テーマ切替: Signal ベースのテーマ管理サービス
   * サブツリー単位のテーマ上書き: `FluentProvider`（またはテーマ適用ディレクティブ）
4. **SSR 安全性**: サーバー実行時に `window` やブラウザ専用 DOM API へ依存しない形でスタイル適用を行い、`DOCUMENT` トークンおよび `isPlatformBrowser(PLATFORM_ID)` を適切に扱う。

## 理由

* `@fluentui/tokens` をそのまま利用することで、Microsoft 公式の Fluent 2 配色・コントラスト・タイポグラフィ・ブランドテーマ生成（`createLightTheme` / `createDarkTheme`）と完全に互換を保てる。
* CSS 変数ベースに統一することで、テーマ切替時にコンポーネントの再生成を伴わず高速に反映でき、Zoneless 環境やサブツリー単位のネストテーマとも相性が良い。

## トレードオフ・影響

* **メリット**: React v9 と同一のテーマオブジェクトをそのまま利用でき、独自テーマ定義の保守コストが不要。
* **デメリット**: 利用者は初期設定でテーマを提供する必要がある（`ng add` による自動登録、未設定時のフォールバック、ドキュメント整備で補う）。`@fluentui/tokens` は `dependencies` に含め、`/theme` から re-export するため、個別のインストールは不要。
