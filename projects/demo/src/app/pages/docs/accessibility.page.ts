import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DemoLocaleService } from '../../demo-locale.service';
import { CodeBlock } from '../../shared/code-block';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock],
  selector: 'app-accessibility-page',
  templateUrl: './accessibility.page.html',
})
export class AccessibilityPage {
  protected readonly demoLocale = inject(DemoLocaleService);

  protected readonly disabledFocusableSnippet = `<button
  fuiButton
  [disabledFocusable]="true"
  fuiTooltip="Save requires at least one change"
  fuiTooltipRelationship="description"
  type="button"
>
  Save
</button>`;

  protected readonly keyboardRows = [
    {
      family: 'Buttons & Links',
      familyJa: 'ボタン・リンク',
      keys: 'Enter / Space activation; disabledFocusable keeps buttons in tab order with aria-disabled="true" while blocking activation.',
      keysJa:
        'Enter / Space で実行。disabledFocusable は aria-disabled="true" を付与しつつ Tab 順に残し、クリックや実行を抑止します。',
    },
    {
      family: 'Dropdown, Combobox & Listbox',
      familyJa: 'Dropdown / Combobox / Listbox',
      keys: 'ArrowUp / ArrowDown, Home / End, Enter / Space selection, Escape to close, typeahead search in Dropdown.',
      keysJa:
        '上下矢印・Home / End で候補移動、Enter / Space で選択、Escape で閉じる。Dropdown は文字キーで前方一致検索に対応。',
    },
    {
      family: 'Menu',
      familyJa: 'Menu',
      keys: 'ArrowUp / ArrowDown item traversal, ArrowRight / ArrowLeft submenu open/close, Enter / Space, Escape.',
      keysJa:
        '上下矢印で項目移動、左右矢印でサブメニュー開閉、Enter / Space で実行、Escape で閉じる。',
    },
    {
      family: 'Dialog & Drawer',
      familyJa: 'Dialog / Drawer',
      keys: 'Focus trapping for modal overlays, Escape dismissal, focus restoration to the trigger on close.',
      keysJa:
        'モーダル時のフォーカストラップ、Escape で閉じる操作、閉じた後にトリガー要素へフォーカスを復元。',
    },
    {
      family: 'Tabs & RadioGroup',
      familyJa: 'Tabs / RadioGroup',
      keys: 'Roving focus with arrow keys (ArrowLeft / ArrowRight or ArrowUp / ArrowDown depending on orientation).',
      keysJa: '向きに応じた矢印キー（左右または上下）によるロービングフォーカス移動。',
    },
    {
      family: 'Slider & SpinButton',
      familyJa: 'Slider / SpinButton',
      keys: 'Arrow keys, PageUp / PageDown, Home / End for step and boundary adjustments.',
      keysJa: '矢印キー・PageUp / PageDown・Home / End でステップ増減および最小・最大値へ移動。',
    },
  ];
}
