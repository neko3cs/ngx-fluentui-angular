# Architecture

`@neko3cs/ngx-fluentui-angular` のアーキテクチャ方針、パッケージ構成、および `@fluentui/react-components`（v9 / Fluent 2）から Angular ネイティブ実装への変換規約を定義します。

コンポーネントごとの実装状況は [コンポーネント対応表](./parity.md) を参照してください。

---

## 1. 全体構成

```mermaid
flowchart LR
  Tokens["@fluentui/tokens (Fluent 2 CSS 変数)"]
  Primitives["@angular/cdk & @angular/aria (Overlay / FocusTrap / WAI-ARIA 基盤)"]
  Lib["@neko3cs/ngx-fluentui-angular (Standalone Components + Signal Forms)"]
  App["Angular App (Zoneless / SSR / Signals)"]

  Tokens --> Lib
  Primitives --> Lib
  Lib --> App
```

### 設計の基本姿勢

* **見た目・状態・アクセシビリティの正**: Microsoft の `@fluentui/react-components`（v9 / Fluent 2）の Storybook・仕様・WAI-ARIA パターンを基準とする。
* **開発者向け API**: React のイディオム（`Slots`・`Context`・`forwardRef` 等）を直訳せず、モダン Angular のイディオム（Standalone Components・Signals・Signal Forms・`ng-content`・DI）へ自然に翻訳する。
* **Light DOM 統一**: Web Components / Shadow DOM は採用せず、すべてのコンポーネントを Light DOM の Angular ネイティブ実装として統一する。

---

## 2. リポジトリ・パッケージ構成

1 つの Angular Workspace 内にライブラリ本体、検証・ショーケース用アプリ、React v9 との比較用 Storybook を同居させます。

```text
ngx-fluentui-angular/
├── docs/
│   ├── architecture.md
│   ├── parity.md               # React v9 とのコンポーネント対応表
│   ├── tests.md
│   └── adr/
└── projects/
    ├── ngx-fluentui-angular/       # npm パッケージ本体 (@neko3cs/ngx-fluentui-angular)
    │   ├── theme/                  # セカンダリエントリーポイント: /theme
    │   ├── button/                 # セカンダリエントリーポイント: /button
    │   ├── field/                  # セカンダリエントリーポイント: /field
    │   ├── input/                  # セカンダリエントリーポイント: /input
    │   ├── dropdown/               # セカンダリエントリーポイント: /dropdown
    │   ├── checkbox/               # セカンダリエントリーポイント: /checkbox
    │   ├── core/                   # 共通の内部基盤（ID 生成・ボタン / リンクの共通挙動・読み上げ通知・ポップアップの配置・フォーカスの復元先）
    │   ├── .../                    # その他のコンポーネント（一覧は parity.md）
    │   ├── schematics/             # ng add スケマティック（CommonJS）
    │   └── src/                    # ルートエントリーポイント（共通 re-export）
    ├── demo/                       # 動作確認・ショーケース・GitHub Pages 用アプリ
    └── storybook/                  # React v9 版と Angular 版を並べて見比べる Storybook（開発専用。手順は tests.md）
```

### セカンダリエントリーポイント方針

* `@angular/build:library` を用い、`projects/ngx-fluentui-angular/package.json` の `exports` でコンポーネント／機能単位のセカンダリエントリーポイント（例: `@neko3cs/ngx-fluentui-angular/button`）を分割する。
* 利用側アプリが必要なコンポーネントだけを取り込めるようにし、Tree-shaking とバンドルサイズ最適化を担保する。
* エントリーポイント間の循環参照を禁止する。共通ユーティリティや内部トークンは専用の内部エントリーポイント（または `/theme`・`/core`）に集約する。

### 依存パッケージと `ng add`

* `@angular/*`（`@angular/cdk` / `@angular/aria` を含む）は、アプリ側と DI シングルトンを共有する必要があるため `peerDependencies` に置く。`@angular/aria` は同一バージョンの CDK を完全一致で要求し、CDK を固定するアプリ（Angular Material 利用時など）で自動インストールが競合するため、optional とする。ライブラリのコードが `@angular/aria` を import するようになった時点で optional を見直す。
* `@fluentui/tokens` は DI に関与しない純粋なトークン定義のため `dependencies` に置き、主要なテーマ・トークン・型を `/theme` から re-export する。
* `ng add` は `@angular/cdk` / `@angular/aria` の追加と `provideFluentTheme()` の登録を行う。バージョンはライブラリの peer 範囲を使い、CDK が導入済みなら `@angular/aria` をその実バージョンに合わせる。登録できない構成では依存の追加だけを行い、手動の手順を警告で示す。スケマティックは `npm run build:lib` の後段で `tsc` により `dist/ngx-fluentui-angular/schematics` へ出力する。

### npm への公開

* GitHub Release の公開を契機に `.github/workflows/publish.yml` が npm Trusted Publishing（OIDC）で公開する。長期トークン（`NPM_TOKEN`）は使用しない。
* リリースタグ `vX.Y.Z`、`projects/ngx-fluentui-angular/package.json` の `version`、`FUI_VERSION` の 3 つを一致させる。不一致の場合は公開前に失敗する。
* `workflow_dispatch` は既定で dry run となり、公開せずに品質チェックとパッケージ内容を確認できる。

---

## 3. React v9 → Angular API 変換規約

コンポーネントを追加・移植する際は、以下の一貫したルールに従います。

| React v9 (`@fluentui/react-components`) | Angular (`@neko3cs/ngx-fluentui-angular`) | 備考 |
| :--- | :--- | :--- |
| Props（読み取り専用） | `input()` / `input.required()` | Signal Inputs を使用。boolean 属性は `booleanAttribute` を活用 |
| 制御／非制御の値（`value`, `checked`, `open`） | `model()` | 双方向バインディングおよび Signal Forms と統一 |
| コールバック Props（`onClick`, `onOpenChange`） | `output()` | ネイティブ DOM イベントと衝突する名前を避ける |
| Slots（`contentBefore`, `icon`, `label` 等） | `<ng-content select="[...]">` | 名前付きスロットまたは専用ディレクティブで投影 |
| `FluentProvider` / React Context | `provideFluentTheme()` + `FluentProvider`（またはテーマディレクティブ） | DI と Signals でアプリ全体およびサブツリーへ伝播 |
| Griffel (`tokens.colorNeutralBackground1`) | CSS カスタムプロパティ (`var(--colorNeutralBackground1)`) | 色・余白・フォント・角丸・影のハードコードを禁止 |
| Tabster / React フック基盤 | `@angular/cdk` / `@angular/aria`（必要時は自前ロジック） | 公開 API を保ったまま内部実装を切り替え可能にする |

### セレクタ・スタイリング規約

* **セレクタ接頭辞**: 要素セレクタは `fui-`（例: `<fui-input>`）、属性セレクタ／ディレクティブは `fui`（例: `fuiButton`）を使用する。`@fluentui/web-components` の `fluent-*` との名前衝突を回避するため。
* **ホスト要素の使い分け**:
  * `Button` など、ネイティブ HTML 要素のセマンティクス・属性・キーボード挙動をそのまま活かす部品は**属性セレクタ**（`<button fuiButton>`, `<a fuiButton>`）とする。
  * スロットや複合的な内部構造を持つ部品（`Field`, `Input`, `Dropdown`, `Checkbox` 等）は**要素セレクタ**（`<fui-field>`, `<fui-input>`, `<fui-dropdown>`, `<fui-checkbox>` 等）とする。
* **CSS カプセル化**: コンポーネントのスタイルは **`ViewEncapsulation.None`** を採用し、すべてのクラス名に **`.fui-*`** プレフィックスを付与する。`<ng-content>` で投影された子要素へのスタイル適用を容易にし、非推奨の `::ng-deep` を回避する。

### ファイル構成規約

コンポーネントは、テンプレート・スタイル・ロジック・テストを原則として別ファイルに分離します。

| ファイル | 役割 |
| :--- | :--- |
| `<name>.ts` | クラス定義、Signal Inputs / Outputs、ホストバインディング、ロジック |
| `<name>.html` | テンプレート（`templateUrl` で参照） |
| `<name>.css` | スタイル（`styleUrl` で参照） |
| `<name>.spec.ts` | Vitest の単体・コンポーネントテスト |

* **理由**: Fluent 2 のプリミティブは、1 つのホスト要素に状態の組み合わせ（appearance / size / shape / disabled / focus-visible / forced-colors）とネイティブ要素との境界責務（SSR ハイドレーション・ARIA・キーボード）が集中し、コードが厚くなりやすい。コンポーネントを無理に細分化せず、役割ごとにファイルを分けることで、見通し・エディタ支援・差分レビューのしやすさを保つ。
* **インライン記述の禁止**: `template` / `styles` のインライン記述は、内容が `<ng-content />` だけの場合も含めて使用しない（`projects/demo` も同様）。例外は `.spec.ts` 内のテスト用ホストコンポーネントのみ。
* **ディレクティブ**: テンプレートを持たないため `.html` は作らない。スタイルが必要な部品は、テンプレートが `<ng-content />` だけでも `@Component` とする（`styleUrl` は `@Component` でのみ使えるため）。
* **複合部品**: 同じエントリーポイント内の親子部品（例: `Card` と `CardHeader`）は、スタイルを親の `.css` にまとめてよい。

### フォームコントロール規約

* **値入力系**（`Input`, `Textarea`, `Dropdown`, `Combobox`, `RadioGroup`, `Slider`, `DatePicker` 等）: `@angular/forms/signals` の **`FormValueControl<T>`** を実装する。
* **真偽値系**（`Checkbox`, `Switch`）: `@angular/forms/signals` の **`FormCheckboxControl`** を実装する。
* 同一クラス上で `ControlValueAccessor` と `FormValueControl` / `FormCheckboxControl` を二重実装しない。
* 新しいフォームコントロールは `/field` の `FuiFormControlBase` を継承し、Signal Forms の状態と `Field` への関連付けを共通化する。
* `Field` コンポーネントはラベル・必須表示・ヒント・バリデーションエラー表示を担い、内包する入力コントロールと `aria-invalid` / `aria-describedby` を関連付ける。

### テーマ・`dir` の Overlay 伝播

* `FluentProvider` は `@angular/cdk/bidi` の `Directionality` を提供する。`dir` 入力が指定されていればその値、未指定なら親 `Directionality`（なければ `'ltr'`）を継承し、実効値が変わったときのみ `change` を emit する。
* ネストした `FluentProvider` の `theme` オーバーライドは祖先分も含めて累積され、`data-fui-theme-scope` / `<style>` は累積結果から生成される。`theme` 未指定の `FluentProvider` は親のスコープ ID を継承する。実効スコープ ID は DI トークン `FLUENT_THEME_SCOPE`（`Signal<string | null>`）として公開する。
* CDK Overlay は、既定では `<body>` 直下に描画され Provider の DOM 子孫にならないため（`inline`・`inlinePopup`・`mountNode` を指定したものは指定先の中に描画される）、`bindFluentOverlayTheme(overlayRef, injector?)` または `CdkConnectedOverlay` と併用する `fuiOverlayTheme` ディレクティブで、`overlayElement` に `data-fui-theme-scope` と `dir` のみを同期する（`.fui-fluent-provider` は付与しない）。
* 同じ関数・ディレクティブは、`FuiPopover` の中身から開いた Overlay を、内部用の DI トークン `FLUENT_OVERLAY_PARENT` で親へ通知する。ホバーで開いた `FuiPopover` は、子の Overlay が開いている間は閉じない。
* `FluentProvider` の要素に `[dir]` を付ける場合、CDK の `BidiModule`（`Dir`）を同じ要素へ適用しないこと（`Directionality` が競合する）。

### ランタイム規約（Zoneless & SSR）

* `Zone.js` に依存せず、`provideZonelessChangeDetection()` 環境で動作すること。状態更新は Signals（`signal` / `computed` / `model`）とイベントハンドラで完結させる。
* SSR / Prerendering 実行時にサーバー側で `window` / `document` / `ResizeObserver` 等のブラウザ専用 API に直接アクセスしない。ブラウザ専用処理は `isPlatformBrowser(PLATFORM_ID)` または `afterNextRender()` / `afterRenderEffect()` でガードする。

---

## 4. 技術スタック

| 領域 | 採用技術 | 役割 |
| :--- | :--- | :--- |
| フレームワーク | Angular v21+（最新安定版・Signal Forms 対応世代 / Standalone / Signals / Zoneless） | コンポーネント・DI・Signal Forms・SSR |
| デザイントークン | `@fluentui/tokens` | Fluent 2 公式テーマ・CSS カスタムプロパティの正本 |
| UI プリミティブ | `@angular/cdk`, `@angular/aria` | Overlay・FocusTrap・Table・標準 WAI-ARIA キーボード制御 |
| ライブラリビルド | `@angular/build:library` | セカンダリエントリーポイント・APF パッケージ出力 |
| テストランナー | Vitest | 単体・コンポーネントテストおよび Zoneless 環境でのテスト実行 |
| 見比べ環境 | Storybook（`@storybook/angular-vite`） | React v9 版との目視・操作による比較（開発専用） |

---

## 5. 技術決定（ADR）一覧

| ID | タイトル | ステータス |
| :--- | :--- | :--- |
| [ADR-001](./adr/ADR-001-angular-native-fluent2.md) | `@fluentui/web-components` ラッパーではなく `@fluentui/react-components` v9 準拠の Angular ネイティブ実装を採用する | Accepted |
| [ADR-002](./adr/ADR-002-signal-forms-first.md) | フォーム連携は Angular Signal Forms（`FormValueControl` / `FormCheckboxControl`）を主軸とする | Accepted |
| [ADR-003](./adr/ADR-003-cdk-and-aria-usage.md) | `@angular/cdk` / `@angular/aria` を土台として活用しつつ、Fluent 2 固有挙動は React v9 仕様を正とする | Accepted |
| [ADR-004](./adr/ADR-004-tokens-and-ssr-theme.md) | `@fluentui/tokens` を CSS 変数として SSR 安全に展開するテーマシステムを採用する | Accepted |
