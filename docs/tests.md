# Testing Strategy

`@neko3cs/ngx-fluentui-angular` におけるテスト方針、検証レベル、およびリリース前の品質基準を定義します。

---

## 1. テストの基本方針

UI コンポーネントライブラリとして、実装詳細（プライベートメソッドや内部 CSS クラス名）ではなく、**利用者とエンドユーザーから観測できる振る舞い**を中心に検証します。

特に以下の 5 点をすべてのコンポーネントにおける重点検証項目とします。

1. **外観・状態属性**: `appearance` / `size` / `shape` / `disabled` / `disabledFocusable` 等に応じたホスト・要素状態と `@fluentui/tokens` CSS 変数の適用
2. **アクセシビリティ（ARIA・キーボード操作）**: `role`・`aria-*` 属性、フォーカス移動、`Enter` / `Space` / `Escape` / 矢印キー操作（`@fluentui/react-components` v9 仕様準拠）
3. **Signal Forms 連携**: `[formField]` 経由の双方向値同期、`disabled` / `readonly` / `touched` 遷移、バリデーションエラーの `Field` 表示連動
4. **Zoneless 動作**: `Zone.js` なしの `provideZonelessChangeDetection()` 環境でユーザー操作や Signal 更新が正しく DOM へ反映されること
5. **SSR / Prerendering 安全性**: サーバーサイドレンダリングおよびビルド時に `window` / `document` 参照エラー等でクラッシュしないこと

---

## 2. テストレベルと検証手段

単体・コンポーネントテストおよび結合テストのテストランナーには **Vitest** を採用します。

ライブラリのテストは、テストファイルごとに環境を分離して実行します（`angular.json` の `isolate: true`）。サーバー描画のテストは Angular が内部で保持する `document` を差し替えるため、分離しないと同じワーカーで後から実行されるファイルが断続的に失敗します。

| レベル | 対象 | 検証内容 |
| :--- | :--- | :--- |
| **単体・コンポーネントテスト（Vitest）** | 各セカンダリエントリーポイント（`/theme`, `/button`, `/field`, `/input`, `/dropdown`, `/checkbox` 等） | テンプレート描画、Signal Inputs / Model / Outputs、キーボード操作、ARIA 属性、Signal Forms バインディング、Zoneless 環境での変更検知 |
| **フォーム・テーマ結合テスト（Vitest）** | 複数コンポーネントの組み合わせ（`Field` + `Input` / `Dropdown` / `Checkbox` + `Button` + `FluentProvider`） | フォーム送信・バリデーション表示、動的 `@for` オプション更新時の選択値同期、Light / Dark およびサブツリーテーマ切替 |
| **スケマティックテスト（Vitest）** | `ng add`（ビルド済みの `dist/ngx-fluentui-angular/schematics`） | 依存バージョンの決定、`provideFluentTheme()` の登録、再実行時の冪等性、対象プロジェクトの判定（事前に `npm run build:lib` が必要） |
| **SSR / ビルド検証** | ライブラリ（`@angular/build:library`）＋ `projects/demo` | セカンダリエントリーポイントのビルド成功、Tree-shaking / 型定義出力確認、SSR / Prerendering ビルドの非クラッシュ確認 |
| **静的解析** | ワークスペース全体 | TypeScript 厳格型チェック（`strict` / `strictTemplates`）、Oxlint、Oxfmt |
| **React v9 との見比べ（手動）** | `projects/storybook` | React v9 版と Angular 版を左右に並べ、外観・状態・キーボード操作・フォーカス・ホバーの差を人が確認（手順は次節） |
| **視覚・手動確認（ローカル）** | `projects/demo` | Light / Dark テーマ、High Contrast（`forced-colors`）、フォーカスリング、実ブラウザ上での SSR / 操作感の検証用アプリ（公開ドキュメントサイトは Storybook へ移行済み） |

### Storybook の構成と React v9 との見比べ

`npm run storybook` で <http://localhost:6006> に起動します。ライブラリのソースを直接読み込むため、事前の `npm run build:lib` は不要です。`npm run build:storybook` で `dist/storybook` に静的ビルドを出力し、GitHub Pages（`https://ngx-fluentui-angular.neko3cs.net/`）へ公開します。

Storybook は次の 3 セクションで構成します。

* **`Concepts/*`**: 利用者向けの導入ガイド（Introduction、Quick Start、Theming、Signal Forms、Accessibility）を MDX で記述（`projects/storybook/src/concepts/`）
* **`Components/*`**: 実装済みコンポーネントのドキュメント・Controls・バリアント例（`projects/storybook/src/components/`）
* **`Comparison/*`**: 開発者向けの React v9 版との左右見比べストーリー（`projects/storybook/src/<name>/`）

React v9 と見比べるときは、次の手順で確認します。

1. `Comparison/*` の `Matrix` ストーリーで、`appearance` × `size` × 状態の一覧を見比べる。表が画面に収まらない場合は `F` キーで全画面表示にする。
2. `Comparison/*` の `Playground` ストーリーで、Controls から props を変えて見比べる。変更は両方へ同時に反映される。入力値や選択値は、それぞれの版が個別に保持する。
3. 両方で同じ操作（`Tab`・矢印キー・`Enter` / `Space`・`Escape`、ホバー、クリック）を行い、フォーカスやオーバーレイの挙動を見比べる。
4. ツールバーでテーマ（Web Light / Web Dark / Teams Light / Teams Dark / Teams High Contrast）と方向（LTR / RTL）を切り替え、1〜3 を繰り返す。

合否は人が判断します。わずかな描画差で失敗しやすいため、スクリーンショットの一致による自動判定は行いません。比較対象は常に React v9 とし、Angular 版の過去の画像とは比較しません。

ストーリーを追加するときは、`projects/storybook/src/<name>/` に次のファイルを置きます。

| ファイル | 内容 |
| :--- | :--- |
| `<name>-options.ts` | 両方の版で共有する選択肢と状態の一覧 |
| `<name>.react.tsx` | React v9 版。args を props として受け取る |
| `<name>-playground.ts` / `.html`、`<name>-matrix.ts` / `.html` | Angular 版。args を同名の input として受け取る |
| `<name>.stories.ts` | `renderComparison()` に両方の版を渡すストーリー |

React と Storybook は、ルートの `package.json` の `devDependencies` にのみ追加します。`@fluentui/react-components` は [対応表](./parity.md) の基準バージョンに固定し、更新するときは両方を同時に変更します。

---

## 3. コンポーネント追加時の完了基準（チェックリスト）

Quality ワークフローでは、ビルド前に以下のチェックを実行します。

* `npm run format:check` で Oxfmt の整形結果を確認します。差分は `npm run format` で修正できます。対象は `projects/` 配下の TypeScript（`.tsx` を含む）、HTML、CSS、SCSS、JSON と、ルートの `angular.json`、`package.json`、`tsconfig.json`、`.github/` 配下の `.yml` です。`button.html` なども `angular-html` として整形します。
* `npm run lint` で `projects/` 配下の TypeScript に Oxlint の `correctness` ルールを適用します。警告・エラーが 1 件でもあれば失敗します。CSS と HTML は整形のみ行います。

新しいコンポーネントまたは機能を追加する PR では、以下をすべて満たすことを完了基準とします。

* [ ] 対象コンポーネントの単体テスト（Vitest）が **Zoneless 環境** で全件パスする
* [ ] 主要なキーボード操作と ARIA 属性（`role`, `aria-disabled`, `aria-invalid`, `aria-expanded`, `aria-selected` 等）のテストがある
* [ ] フォーム部品の場合、Signal Forms（`[formField]`）の双方向バインディング・`disabled`・`touched`・バリデーション表示のテストがある
* [ ] `ng build ngx-fluentui-angular`（全セカンダリエントリーポイント）および `ng build demo`（SSR / Prerendering 含む）がエラーなく完了する
* [ ] `projects/demo` に該当コンポーネントの動作確認用サンプルが追加されている
* [ ] Storybook で React 版と見比べた（`projects/storybook` に該当コンポーネントのストーリーが追加されている）

---

## 4. 重点リスクと検証限界

* **JSDOM / 仮想ブラウザの限界**: CSS の視覚的な崩れ、オーバーレイの正確な座標計算、`:focus-visible` や `forced-colors`（High Contrast Mode）の描画は単体テストだけでは完全に検出できないため、`projects/demo` を実ブラウザで確認し、必要に応じて E2E / ブラウザテスト（Playwright 等）を段階的に導入する。
* **React v9 との仕様差分**: `@fluentui/react-components` v9 側のマイナー更新に伴うスタイル・挙動変更は自動検知されないため、コンポーネント移植・更新時に `projects/storybook` での見比べに加え、React v9 の Storybook / テスト仕様をリファレンスとして照合する。
