# ADR-002: フォーム連携は Angular Signal Forms を主軸とする

* **ステータス**: Accepted
* **日付**: 2026-12-19
* **関連 Issue**: [#1](https://github.com/neko3cs/ngx-fluentui-angular/issues/1)

## コンテキスト

Angular のフォームコントロール実装には、従来の `ControlValueAccessor`（Reactive Forms / Template-driven Forms 向け）と、モダン Angular の **Signal Forms（`@angular/forms/signals` の `FormValueControl` / `FormCheckboxControl`）** がある。

Angular の仕様上、同一のコンポーネント／ディレクティブクラスに `ControlValueAccessor` と `FormValueControl` / `FormCheckboxControl` の両方を実装することは禁止されている。

## 決定

**すべてのフォーム入力コンポーネントで Angular Signal Forms（`FormValueControl<T>` / `FormCheckboxControl`）を第一級サポートの主軸として採用する。**

* 値コントロール（`Input`, `Textarea`, `Dropdown`, `Combobox`, `RadioGroup`, `Slider`, `DatePicker` 等）: `FormValueControl<T>` を実装し、`readonly value = model<T>(...)` を公開する。
* 真偽値コントロール（`Checkbox`, `Switch`）: `FormCheckboxControl` を実装し、`readonly checked = model<boolean>(false)` を公開する。
* 同一クラスでの `ControlValueAccessor` との二重実装は行わない。

## 理由

1. **ボイラープレートの排除と Signals / Zoneless との親和性**
   `NG_VALUE_ACCESSOR` や `forwardRef`、`registerOnChange` / `writeValue` といった冗長なコールバック管理が不要になり、`model()` と `input()` のみで Zoneless 環境の変更検知と自然に噛み合う。
2. **状態シグナルの自動バインディング**
   `[formField]` から `disabled`・`readonly`・`touched`・`invalid`・`errors`・`required` 等の状態シグナルが自動で渡されるため、`Field` や各入力コンポーネントの ARIA 属性・エラー表示を簡潔に連動させられる。
3. **将来性**
   新規に立ち上げるモダン Angular 向けライブラリとして、Signal Forms を標準インターフェースに据えることで長期的な保守性と設計の簡潔さを確保できる。

## トレードオフ・影響

* **メリット**: フォームコントロールの実装が簡潔・型安全になり、Zoneless との相性が非常に良い。
* **デメリット**: 古い Angular バージョン（Signal Forms 未搭載世代）はサポート対象外となる。既存 Reactive Forms (`formControlName`) との相互運用性についてはテストおよびドキュメントで挙動を明示する。
