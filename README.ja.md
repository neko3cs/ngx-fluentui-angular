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
  <a href="./README.md">English</a> | 日本語
</p>

> **Status:** `v0.2.0` MVP です。このリリースではテーマプロバイダーと Button / Field / Input / Checkbox / Dropdown を提供します。`v1.0.0` までは API が変更される可能性があります。追加コンポーネントは [Issue #1](https://github.com/neko3cs/ngx-fluentui-angular/issues/1) で管理しています。

> **Note:** 本プロジェクトは非公式のコミュニティプロジェクトであり、Microsoft または Google と提携・承認・後援関係にはありません。

Microsoft の **Fluent 2 Design System（`@fluentui/react-components` v9）** に準拠した、Angular ネイティブ実装の UI コンポーネントライブラリ（`@neko3cs/ngx-fluentui-angular`）です。

[ライブデモ](https://neko3cs.github.io/ngx-fluentui-angular/) | [npm パッケージ](https://www.npmjs.com/package/@neko3cs/ngx-fluentui-angular)

## 対応環境

- Angular 22+ (`@angular/core`, `@angular/common`, `@angular/forms`, `@angular/platform-browser`: `^22.3.0`)
- `@angular/cdk` `^22.3.0`, `@angular/aria` `^22.3.0`
- `@fluentui/tokens` `^1.0.0-alpha.25`（依存パッケージとして自動でインストールされます）
- Zoneless Change Detection（`provideZonelessChangeDetection()`）
- SSR / Hydration / Prerendering に対応

## インストール

```bash
ng add @neko3cs/ngx-fluentui-angular
```

`@angular/cdk` と `@angular/aria` を追加し（CDK を導入済みの場合は `@angular/aria` をそのバージョンに合わせます）、アプリケーション設定に `provideFluentTheme(webLightTheme)` を登録します。

| オプション     | 説明                                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `--project`    | 設定対象のアプリケーション。省略時はカレントディレクトリから判定し、決められない場合は必須                                    |
| `--theme`      | 初期テーマ。`webLightTheme`（既定）, `webDarkTheme`, `teamsLightTheme`, `teamsDarkTheme`, `teamsHighContrastTheme` のいずれか |
| `--skip-theme` | 依存パッケージの追加だけを行い、`provideFluentTheme()` を登録しない                                                           |

手動で設定する場合は、パッケージをインストールしてからクイックスタートの手順 1 を行います。

```bash
npm install @neko3cs/ngx-fluentui-angular @angular/cdk @angular/aria
```

## クイックスタート

### 1. テーマを設定する

`ng add` を使った場合、この設定は完了しています。

```ts
// app.config.ts
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideFluentTheme, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';

export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection(), provideFluentTheme(webLightTheme)],
};
```

### 2. コンポーネントを使う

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

### 3. テーマを切り替える

アプリ全体のテーマは `FluentThemeService.setTheme()` で切り替えます。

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

サブツリーのテーマや `dir` は `<fui-fluent-provider>` で上書きできます。CDK Overlay は `<body>` 直下に描画されるため、`cdkConnectedOverlay` に `[fuiOverlayTheme]` を付与する（または `bindFluentOverlayTheme(overlayRef, injector?)` を呼び出す）ことで、テーマスコープと `dir` をオーバーレイへ伝播できます。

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

## 提供コンポーネントとセカンダリエントリーポイント（v0.2.0）

以下のセカンダリエントリーポイントからインポートします。ルートの `@neko3cs/ngx-fluentui-angular` はすべてを再エクスポートします。

| エントリーポイント | 公開シンボル                                                                                                                                                                                                                                           | セレクタ                                                                                                                         | Signal Forms                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `/theme`           | `provideFluentTheme`, `FluentThemeService`, `FluentProvider`, `FluentOverlayTheme`, `bindFluentOverlayTheme`, `FLUENT_THEME_SCOPE`, `FLUENT_SUBTREE_THEME`, `createThemeStyleRules`, `getThemeScopeId`, `themeToCssVariables`                          | `fui-fluent-provider`, `[fuiFluentProvider]`, `[fuiOverlayTheme]`                                                                | —                                                     |
| `/button`          | `FuiButton`, `FuiButtonIcon`, `FuiButtonAppearance`, `FuiButtonIconPosition`, `FuiButtonShape`, `FuiButtonSize`                                                                                                                                        | `button[fuiButton]`, `a[fuiButton]`, `[fuiButtonIcon]`                                                                           | —                                                     |
| `/field`           | `FuiField`, `FuiFieldLabel`, `FuiFieldHint`, `FuiFieldValidationMessage`, `FuiFieldValidationIcon`, `FuiFieldControl`, `FUI_FIELD_CONTEXT`, `FuiFieldContext`, `FuiFieldOrientation`, `FuiFieldSize`, `FuiFieldValidationState`, `FuiAriaInvalidValue` | `fui-field`, `[fuiFieldControl]`, `[fuiFieldLabel]`, `[fuiFieldHint]`, `[fuiFieldValidationMessage]`, `[fuiFieldValidationIcon]` | —（コントロールをラップ。`[formField]` の状態と併用） |
| `/input`           | `FuiInput`, `FuiInputContentBefore`, `FuiInputContentAfter`, `FuiInputAppearance`, `FuiInputSize`                                                                                                                                                      | `fui-input`, `[fuiInputContentBefore]`, `[fuiInputContentAfter]`                                                                 | `FormValueControl<string>`                            |
| `/checkbox`        | `FuiCheckbox`, `FuiCheckboxLabelPosition`, `FuiCheckboxShape`, `FuiCheckboxSize`                                                                                                                                                                       | `fui-checkbox`                                                                                                                   | `FormCheckboxControl`                                 |
| `/dropdown`        | `FuiDropdown`, `FuiOption`, `FuiDropdownAppearance`, `FuiDropdownSize`                                                                                                                                                                                 | `fui-dropdown`, `fui-option`                                                                                                     | `FormValueControl<string>`                            |
| `/core`            | `FUI_VERSION`                                                                                                                                                                                                                                          | —                                                                                                                                | —                                                     |

`/theme` は `@fluentui/tokens` の以下のシンボルも再エクスポートするため、個別にインストールする必要はありません。

- テーマ: `webLightTheme`, `webDarkTheme`, `teamsLightTheme`, `teamsDarkTheme`, `teamsHighContrastTheme`
- テーマ生成関数: `createLightTheme`, `createDarkTheme`, `createTeamsDarkTheme`, `createHighContrastTheme`
- トークンと型: `tokens`, `Theme`, `PartialTheme`, `BrandVariants`

## Signal Forms 連携例

`<fui-input>` / `<fui-dropdown>` / `<fui-checkbox>` は `@angular/forms/signals` の `[formField]` で直接バインドでき、`<fui-field>` でラベル・必須表示・検証メッセージを表示できます。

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
