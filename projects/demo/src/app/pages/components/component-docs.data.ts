export interface ComponentDocItem {
  readonly path: string;
  readonly label: string;
  readonly keywordsJa: readonly string[];
  readonly entryPoint: string;
  readonly summaryEn: string;
  readonly summaryJa: string;
  readonly selectors: readonly string[];
  readonly signalForms?: string;
  readonly keyInputs: readonly string[];
  readonly importCode: string;
  readonly templateCode: string;
}

export interface ComponentCategory {
  readonly title: string;
  readonly titleJa: string;
  readonly items: readonly ComponentDocItem[];
}

export const COMPONENT_CATEGORIES: readonly ComponentCategory[] = [
  {
    title: 'Theme',
    titleJa: 'テーマ',
    items: [
      {
        path: 'theme',
        label: 'Theme',
        keywordsJa: ['テーマ', 'ダークモード', 'ハイコントラスト', 'トークン'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/theme',
        summaryEn:
          'Application-wide theming with provideFluentTheme / FluentThemeService, subtree scoping with FluentProvider, and CDK overlay theme propagation.',
        summaryJa:
          'provideFluentTheme / FluentThemeService による全体テーマ管理、FluentProvider によるサブツリー上書き、CDK オーバーレイへのテーマ伝播を提供します。',
        selectors: ['fui-fluent-provider', '[fuiFluentProvider]', '[fuiOverlayTheme]'],
        keyInputs: ['theme', 'dir'],
        importCode: `import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';\nimport { FluentProvider, provideFluentTheme, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';`,
        templateCode: `<fui-fluent-provider [theme]="darkTheme" dir="rtl">\n  <button fuiButton appearance="primary" type="button">Scoped theme</button>\n</fui-fluent-provider>`,
      },
    ],
  },
  {
    title: 'Buttons & Links',
    titleJa: 'ボタン・リンク',
    items: [
      {
        path: 'button',
        label: 'Button',
        keywordsJa: ['ボタン', 'トグル', 'スプリット'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/button',
        summaryEn:
          'Apply fuiButton or fuiCompoundButton to button / a, or use fuiToggleButton, fuiMenuButton, and fui-split-button to trigger actions.',
        summaryJa:
          'button / a 要素に fuiButton や fuiCompoundButton を適用するほか、button 向けの fuiToggleButton / fuiMenuButton や fui-split-button を提供します。',
        selectors: [
          'button[fuiButton]',
          'a[fuiButton]',
          'button[fuiCompoundButton]',
          'a[fuiCompoundButton]',
          'button[fuiToggleButton]',
          'button[fuiMenuButton]',
          'fui-split-button',
        ],
        keyInputs: [
          'appearance',
          'size',
          'shape',
          'iconPosition',
          'iconOnly',
          'disabled',
          'disabledFocusable',
        ],
        importCode: `import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';`,
        templateCode: `<button fuiButton appearance="primary" size="medium" type="button">\n  Save changes\n</button>`,
      },
      {
        path: 'link',
        label: 'Link',
        keywordsJa: ['リンク', 'アンカー'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/link',
        summaryEn: 'Apply fuiLink to an anchor (a) or button element for Fluent 2 link styling.',
        summaryJa:
          'a 要素または button 要素に fuiLink を適用して Fluent 2 スタイルのリンクを表示します。',
        selectors: ['a[fuiLink]', 'button[fuiLink]'],
        keyInputs: ['appearance', 'inline', 'disabled', 'disabledFocusable'],
        importCode: `import { FuiLink } from '@neko3cs/ngx-fluentui-angular/link';`,
        templateCode: `<a fuiLink appearance="default" href="https://fluent2.microsoft.design" target="_blank" rel="noopener noreferrer">\n  Fluent 2 Design System\n</a>`,
      },
    ],
  },
  {
    title: 'Forms',
    titleJa: 'フォーム',
    items: [
      {
        path: 'field',
        label: 'Field',
        keywordsJa: ['フィールド', 'バリデーション', 'エラー', 'フォーム'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/field',
        summaryEn:
          'Associates labels, hints, and validation messages with form controls via aria-describedby and aria-invalid.',
        summaryJa:
          'ラベル・ヒント・バリデーションメッセージを aria-describedby / aria-invalid でフォームコントロールに自動関連付けします。',
        selectors: ['fui-field', '[fuiFieldControl]', '[fuiFieldLabel]', '[fuiFieldHint]'],
        keyInputs: [
          'label',
          'hint',
          'required',
          'validationState',
          'validationMessage',
          'size',
          'orientation',
        ],
        importCode: `import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';\nimport { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';`,
        templateCode: `<fui-field label="Email" required hint="Work email address" validationState="error" validationMessage="Email is required.">\n  <fui-input type="email" placeholder="name@example.com" />\n</fui-field>`,
      },
      {
        path: 'label',
        label: 'Label',
        keywordsJa: ['ラベル'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/label',
        summaryEn:
          'Apply fuiLabel to a native label element with size, weight, and required styling.',
        summaryJa:
          'ネイティブの label 要素に fuiLabel を適用し、サイズ・太字・必須マークのスタイルを付与します。',
        selectors: ['label[fuiLabel]'],
        keyInputs: ['size', 'weight', 'required', 'disabled'],
        importCode: `import { FuiLabel } from '@neko3cs/ngx-fluentui-angular/label';`,
        templateCode: `<label fuiLabel weight="semibold" required for="username">Username</label>`,
      },
      {
        path: 'input',
        label: 'Input',
        keywordsJa: ['入力', 'テキストボックス', 'インプット'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/input',
        summaryEn:
          'Single-line text input implementing Signal Forms FormValueControl<string> with before/after content slots.',
        summaryJa:
          'Signal Forms の FormValueControl<string> を実装した 1 行テキスト入力です。前後へのアイコン・テキスト配置にも対応します。',
        selectors: ['fui-input', '[fuiInputContentBefore]', '[fuiInputContentAfter]'],
        signalForms: 'FormValueControl<string>',
        keyInputs: ['value', 'appearance', 'size', 'type', 'placeholder', 'disabled', 'readonly'],
        importCode: `import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';`,
        templateCode: `<fui-input appearance="outline" placeholder="Enter your name" [(value)]="name" />`,
      },
      {
        path: 'textarea',
        label: 'Textarea',
        keywordsJa: ['テキストエリア', '複数行入力'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/textarea',
        summaryEn:
          'Multi-line text input implementing Signal Forms FormValueControl<string> with resize and appearance options.',
        summaryJa:
          'Signal Forms の FormValueControl<string> を実装した複数行テキスト入力です。リサイズ方向や外観を切り替えられます。',
        selectors: ['fui-textarea'],
        signalForms: 'FormValueControl<string>',
        keyInputs: ['value', 'appearance', 'size', 'resize', 'placeholder', 'disabled', 'readonly'],
        importCode: `import { FuiTextarea } from '@neko3cs/ngx-fluentui-angular/textarea';`,
        templateCode: `<fui-textarea appearance="outline" resize="vertical" placeholder="Write a note..." [(value)]="notes" />`,
      },
      {
        path: 'checkbox',
        label: 'Checkbox',
        keywordsJa: ['チェックボックス'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/checkbox',
        summaryEn:
          'Signal Forms FormCheckboxControl supporting checked and indeterminate states, shapes, and label positions.',
        summaryJa:
          'Signal Forms の FormCheckboxControl を実装したチェックボックスです。indeterminate（不確定）状態や形状・ラベル位置に対応します。',
        selectors: ['fui-checkbox'],
        signalForms: 'FormCheckboxControl',
        keyInputs: [
          'checked',
          'indeterminate',
          'label',
          'labelPosition',
          'size',
          'shape',
          'disabled',
        ],
        importCode: `import { FuiCheckbox } from '@neko3cs/ngx-fluentui-angular/checkbox';`,
        templateCode: `<fui-checkbox label="I agree to the terms" [(checked)]="accepted" />`,
      },
      {
        path: 'switch',
        label: 'Switch',
        keywordsJa: ['スイッチ', 'トグル'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/switch',
        summaryEn: 'Toggle switch implementing Signal Forms FormCheckboxControl.',
        summaryJa: 'Signal Forms の FormCheckboxControl を実装したトグルスイッチです。',
        selectors: ['fui-switch'],
        signalForms: 'FormCheckboxControl',
        keyInputs: ['checked', 'label', 'labelPosition', 'size', 'disabled', 'readonly'],
        importCode: `import { FuiSwitch } from '@neko3cs/ngx-fluentui-angular/switch';`,
        templateCode: `<fui-switch label="Enable notifications" [(checked)]="enabled" />`,
      },
      {
        path: 'radio',
        label: 'Radio',
        keywordsJa: ['ラジオボタン', 'ラジオ'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/radio',
        summaryEn:
          'fui-radio-group with fui-radio items implementing Signal Forms FormValueControl<string>.',
        summaryJa:
          'Signal Forms の FormValueControl<string> を実装したラジオボタングループ（fui-radio-group / fui-radio）です。',
        selectors: ['fui-radio-group', 'fui-radio'],
        signalForms: 'FormValueControl<string>',
        keyInputs: ['value', 'layout', 'disabled', 'label', 'labelPosition'],
        importCode: `import { FuiRadio, FuiRadioGroup } from '@neko3cs/ngx-fluentui-angular/radio';`,
        templateCode: `<fui-radio-group layout="vertical" [(value)]="fruit" aria-label="Favorite fruit">\n  <fui-radio value="apple" label="Apple" />\n  <fui-radio value="banana" label="Banana" />\n</fui-radio-group>`,
      },
      {
        path: 'slider',
        label: 'Slider',
        keywordsJa: ['スライダー', 'レンジ'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/slider',
        summaryEn:
          'Range slider implementing Signal Forms FormValueControl<number> with horizontal and vertical orientations.',
        summaryJa:
          'Signal Forms の FormValueControl<number> を実装したスライダーです。水平・垂直レイアウトやステップ指定に対応します。',
        selectors: ['fui-slider'],
        signalForms: 'FormValueControl<number>',
        keyInputs: ['value', 'min', 'max', 'step', 'size', 'vertical', 'disabled'],
        importCode: `import { FuiSlider } from '@neko3cs/ngx-fluentui-angular/slider';`,
        templateCode: `<fui-slider [min]="0" [max]="100" [step]="5" [(value)]="volume" aria-label="Volume" />`,
      },
      {
        path: 'spinbutton',
        label: 'SpinButton',
        keywordsJa: ['スピンボタン', '数値入力', 'ステッパー'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/spinbutton',
        summaryEn:
          'Numeric stepper implementing Signal Forms FormValueControl<number | null> with bounds, step, and custom display formatting.',
        summaryJa:
          'Signal Forms の FormValueControl<number | null> を実装した数値入力です。最小/最大値・ステップ増減・表示フォーマットに対応します。',
        selectors: ['fui-spin-button'],
        signalForms: 'FormValueControl<number | null>',
        keyInputs: [
          'value',
          'min',
          'max',
          'step',
          'stepPage',
          'appearance',
          'size',
          'displayWith',
          'disabled',
        ],
        importCode: `import { FuiSpinButton } from '@neko3cs/ngx-fluentui-angular/spinbutton';`,
        templateCode: `<fui-spin-button [min]="0" [max]="100" [step]="1" [(value)]="quantity" aria-label="Quantity" />`,
      },
      {
        path: 'select',
        label: 'Select',
        keywordsJa: ['セレクト', '選択'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/select',
        summaryEn:
          'Styled native select element implementing Signal Forms FormValueControl<string>.',
        summaryJa:
          'ネイティブの select 要素を Fluent 2 スタイルでラップした Signal Forms FormValueControl<string> コンポーネントです。',
        selectors: ['fui-select'],
        signalForms: 'FormValueControl<string>',
        keyInputs: ['value', 'appearance', 'size', 'disabled'],
        importCode: `import { FuiSelect } from '@neko3cs/ngx-fluentui-angular/select';`,
        templateCode: `<fui-select appearance="outline" [(value)]="color" aria-label="Color">\n  <option value="red">Red</option>\n  <option value="green">Green</option>\n</fui-select>`,
      },
      {
        path: 'dropdown',
        label: 'Dropdown',
        keywordsJa: ['ドロップダウン', 'リストボックス', '選択'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/dropdown',
        summaryEn:
          'Custom dropdown and standalone fui-listbox with fui-option children, supporting single/multiselect, clearable, and Signal Forms.',
        summaryJa:
          'fui-option を子に持つドロップダウンと単独の fui-listbox です。単一/複数選択・clearable・Signal Forms に対応します。',
        selectors: ['fui-dropdown', 'fui-listbox', 'fui-option', 'fui-option-group'],
        signalForms: 'FormValueControl<string> (multiselect: readonly string[])',
        keyInputs: [
          'value',
          'multiselect',
          'clearable',
          'inlinePopup',
          'appearance',
          'size',
          'placeholder',
          'disabled',
        ],
        importCode: `import { FuiDropdown, FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';`,
        templateCode: `<fui-dropdown placeholder="Select a pet" clearable [(value)]="pet">\n  <fui-option value="cat">Cat</fui-option>\n  <fui-option value="dog">Dog</fui-option>\n</fui-dropdown>`,
      },
      {
        path: 'combobox',
        label: 'Combobox',
        keywordsJa: ['コンボボックス', 'オートコンプリート', '検索選択'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/combobox',
        summaryEn:
          'Text input combined with a filterable option list supporting freeform entry, multiselect, and Signal Forms.',
        summaryJa:
          '入力による絞り込み（filter）・自由入力（freeform）・複数選択・Signal Forms に対応したコンボボックスです。',
        selectors: ['fui-combobox'],
        signalForms: 'FormValueControl<string> (multiselect: readonly string[])',
        keyInputs: [
          'value',
          'filter',
          'freeform',
          'multiselect',
          'clearable',
          'inlinePopup',
          'appearance',
          'size',
          'disabled',
        ],
        importCode: `import { FuiCombobox } from '@neko3cs/ngx-fluentui-angular/combobox';\nimport { FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';`,
        templateCode: `<fui-combobox filter clearable placeholder="Search fruit..." [(value)]="fruit">\n  <fui-option value="Apple">Apple</fui-option>\n  <fui-option value="Banana">Banana</fui-option>\n</fui-combobox>`,
      },
      {
        path: 'search',
        label: 'SearchBox',
        keywordsJa: ['検索', 'サーチボックス', '検索ボックス', 'クリア'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/search',
        summaryEn:
          'Search input implementing Signal Forms FormValueControl<string> with a leading search icon, before/after slots, and a dismiss button.',
        summaryJa:
          'Signal Forms の FormValueControl<string> を実装した検索入力です。検索アイコン・前後スロット・消去ボタン（フォーカス維持）を備えます。',
        selectors: ['fui-search-box', '[fuiSearchBoxContentBefore]', '[fuiSearchBoxContentAfter]'],
        signalForms: 'FormValueControl<string>',
        keyInputs: [
          'value',
          'appearance',
          'size',
          'placeholder',
          'clearLabel',
          'disabled',
          'readonly',
        ],
        importCode: `import { FuiSearchBox } from '@neko3cs/ngx-fluentui-angular/search';`,
        templateCode: `<fui-search-box appearance="outline" placeholder="Search..." [(value)]="query" />`,
      },
      {
        path: 'infolabel',
        label: 'InfoLabel',
        keywordsJa: ['インフォラベル', '情報ラベル', 'ヘルプ', 'ツールチップ', 'ポップオーバー'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/infolabel',
        summaryEn:
          'Combines a Label with an InfoButton popover that displays contextual information and restores focus on close.',
        summaryJa:
          'Label と InfoButton を組み合わせ、補足説明をポップオーバーで表示するコンポーネントです。閉じた後はボタンへフォーカスが戻ります。',
        selectors: ['fui-info-label', 'fui-info-button', 'ng-template[fuiInfoContent]'],
        keyInputs: ['info', 'size', 'weight', 'required', 'disabled', 'inline', 'for', 'open'],
        importCode: `import { FuiInfoLabel } from '@neko3cs/ngx-fluentui-angular/infolabel';`,
        templateCode: `<fui-info-label for="api-key" info="Generate an API key from Settings.">\n  API key\n</fui-info-label>`,
      },
      {
        path: 'rating',
        label: 'Rating',
        keywordsJa: ['レーティング', '評価', '星', 'スター'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/rating',
        summaryEn:
          'Interactive Rating implementing Signal Forms FormValueControl<number> with half-star steps, custom icons, and read-only RatingDisplay.',
        summaryJa:
          'Signal Forms の FormValueControl<number> を実装したレーティング入力（0.5 刻み・カスタムアイコン対応）と読み取り専用の RatingDisplay を提供します。',
        selectors: [
          'fui-rating',
          'fui-rating-display',
          'fui-rating-item',
          'ng-template[fuiRatingIconFilled]',
          'ng-template[fuiRatingIconOutline]',
        ],
        signalForms: 'FormValueControl<number>',
        keyInputs: ['value', 'max', 'step', 'size', 'color', 'itemLabel', 'compact', 'count'],
        importCode: `import { FuiRating, FuiRatingDisplay } from '@neko3cs/ngx-fluentui-angular/rating';`,
        templateCode: `<fui-rating [(value)]="score" [step]="0.5" color="marigold" aria-label="Rating" />`,
      },
      {
        path: 'color-picker',
        label: 'ColorPicker',
        keywordsJa: ['カラーピッカー', '色選択', 'HSV', 'アルファ', 'スライダー'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/color-picker',
        summaryEn:
          'HSV ColorPicker implementing Signal Forms FormValueControl<FuiHsvColor> with ColorArea, ColorSlider, and AlphaSlider.',
        summaryJa:
          'Signal Forms の FormValueControl<FuiHsvColor> を実装したカラーピッカーです。ColorArea・ColorSlider・AlphaSlider と RTL に対応します。',
        selectors: ['fui-color-picker', 'fui-color-area', 'fui-color-slider', 'fui-alpha-slider'],
        signalForms: 'FormValueControl<FuiHsvColor>',
        keyInputs: ['value', 'shape', 'channel', 'vertical', 'transparency', 'disabled'],
        importCode: `import { FuiAlphaSlider, FuiColorArea, FuiColorPicker, FuiColorSlider } from '@neko3cs/ngx-fluentui-angular/color-picker';`,
        templateCode: `<fui-color-picker [(value)]="color" aria-label="Color">\n  <fui-color-area />\n  <fui-color-slider />\n  <fui-alpha-slider />\n</fui-color-picker>`,
      },
      {
        path: 'swatch-picker',
        label: 'SwatchPicker',
        keywordsJa: ['スウォッチピッカー', 'カラーパレット', '色見本', 'グリッド'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/swatch-picker',
        summaryEn:
          'Row or grid SwatchPicker implementing Signal Forms FormValueControl<string> with ColorSwatch, ImageSwatch, and EmptySwatch.',
        summaryJa:
          'Signal Forms の FormValueControl<string> を実装したスウォッチピッカーです。row / grid レイアウト、ColorSwatch・ImageSwatch・EmptySwatch に対応します。',
        selectors: [
          'fui-swatch-picker',
          'fui-swatch-picker-row',
          'button[fuiColorSwatch]',
          'button[fuiImageSwatch]',
          'button[fuiEmptySwatch]',
        ],
        signalForms: 'FormValueControl<string>',
        keyInputs: ['value', 'layout', 'focusMode', 'size', 'shape', 'spacing', 'color', 'src'],
        importCode: `import { FuiColorSwatch, FuiSwatchPicker } from '@neko3cs/ngx-fluentui-angular/swatch-picker';`,
        templateCode: `<fui-swatch-picker [(value)]="color" shape="rounded" aria-label="Colors">\n  <button fuiColorSwatch color="#c50f1f" value="red" aria-label="Red"></button>\n  <button fuiColorSwatch color="#0078d4" value="blue" aria-label="Blue"></button>\n</fui-swatch-picker>`,
      },
      {
        path: 'tag-picker',
        label: 'TagPicker',
        keywordsJa: ['タグピッカー', 'マルチセレクト', 'タグ選択', 'オートコンプリート'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/tag-picker',
        summaryEn:
          'Multi-select TagPicker implementing Signal Forms FormValueControl<readonly string[]> with filterable options, Backspace removal, and keyboard navigation.',
        summaryJa:
          'Signal Forms の FormValueControl<readonly string[]> を実装したタグピッカーです。絞り込み入力・Backspace 削除・タグと入力間のキーボード移動に対応します。',
        selectors: [
          'fui-tag-picker',
          'fui-tag-picker-control',
          'fui-tag-picker-group',
          'input[fuiTagPickerInput]',
          'button[fuiTagPickerButton]',
          'fui-tag-picker-list',
          'fui-tag-picker-option',
          'fui-tag-picker-option-group',
        ],
        signalForms: 'FormValueControl<readonly string[]>',
        keyInputs: ['value', 'open', 'appearance', 'size', 'noPopover', 'inline', 'disabled'],
        importCode: `import { FuiTagPicker, FuiTagPickerControl, FuiTagPickerGroup, FuiTagPickerInput, FuiTagPickerList, FuiTagPickerOption } from '@neko3cs/ngx-fluentui-angular/tag-picker';\nimport { FuiTag } from '@neko3cs/ngx-fluentui-angular/tags';`,
        templateCode: `<fui-tag-picker [(value)]="selected" aria-label="Skills">\n  <fui-tag-picker-control>\n    <fui-tag-picker-group>\n      @for (tag of selected(); track tag) {\n        <fui-tag [value]="tag">{{ tag }}</fui-tag>\n      }\n    </fui-tag-picker-group>\n    <input fuiTagPickerInput placeholder="Add..." />\n  </fui-tag-picker-control>\n  <fui-tag-picker-list>\n    <fui-tag-picker-option value="Angular">Angular</fui-tag-picker-option>\n  </fui-tag-picker-list>\n</fui-tag-picker>`,
      },
    ],
  },
  {
    title: 'Display & Surfaces',
    titleJa: '表示・サーフェス',
    items: [
      {
        path: 'text',
        label: 'Text',
        keywordsJa: ['テキスト', 'タイポグラフィ', '文字'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/text',
        summaryEn:
          'Apply fuiText to semantic HTML elements for Fluent 2 typography presets, weights, and truncation.',
        summaryJa:
          '適切なセマンティック要素に fuiText を適用し、Fluent 2 のタイポグラフィプリセットや省略表示を適用します。',
        selectors: ['[fuiText]'],
        keyInputs: [
          'preset',
          'size',
          'weight',
          'font',
          'align',
          'block',
          'truncate',
          'wrap',
          'italic',
          'underline',
        ],
        importCode: `import { FuiText } from '@neko3cs/ngx-fluentui-angular/text';`,
        templateCode: `<h2 fuiText preset="title2" block>Section Heading</h2>\n<p fuiText preset="body1" block>Body copy styled with Fluent 2 tokens.</p>`,
      },
      {
        path: 'divider',
        label: 'Divider',
        keywordsJa: ['区切り線', 'ディバイダー'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/divider',
        summaryEn: 'Horizontal or vertical separator with optional aligned label content.',
        summaryJa: 'ラベルを配置できる水平・垂直の区切り線コンポーネントです。',
        selectors: ['fui-divider'],
        keyInputs: ['appearance', 'alignContent', 'inset', 'vertical'],
        importCode: `import { FuiDivider } from '@neko3cs/ngx-fluentui-angular/divider';`,
        templateCode: `<fui-divider appearance="subtle" alignContent="center">Or</fui-divider>`,
      },
      {
        path: 'badge',
        label: 'Badge',
        keywordsJa: ['バッジ', 'ステータス', 'カウンター'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/badge',
        summaryEn:
          'Status indicators including fui-badge, fui-counter-badge, and fui-presence-badge.',
        summaryJa:
          'ステータスや件数・プレゼンス状態を表示する fui-badge / fui-counter-badge / fui-presence-badge を提供します。',
        selectors: ['fui-badge', 'fui-counter-badge', 'fui-presence-badge', '[fuiBadgeIcon]'],
        keyInputs: ['appearance', 'color', 'shape', 'size', 'count', 'status', 'outOfOffice'],
        importCode: `import { FuiBadge, FuiCounterBadge, FuiPresenceBadge } from '@neko3cs/ngx-fluentui-angular/badge';`,
        templateCode: `<fui-badge appearance="tint" color="success">Active</fui-badge>\n<fui-counter-badge [count]="5" color="danger" />\n<fui-presence-badge status="available" />`,
      },
      {
        path: 'avatar',
        label: 'Avatar',
        keywordsJa: ['アバター', 'アイコン', 'プロフィール'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/avatar',
        summaryEn:
          'User avatars with initials, image fallback, presence badges, and grouped layouts with overflow popovers.',
        summaryJa:
          'イニシャル・画像フォールバック・プレゼンス表示に対応したアバターと、オーバーフローポップオーバー付きの AvatarGroup です。',
        selectors: [
          'fui-avatar',
          'fui-avatar-group',
          'fui-avatar-group-item',
          'fui-avatar-group-popover',
        ],
        keyInputs: ['name', 'image', 'size', 'shape', 'color', 'presence', 'active', 'layout'],
        importCode: `import { FuiAvatar } from '@neko3cs/ngx-fluentui-angular/avatar';`,
        templateCode: `<fui-avatar name="Katri Athokas" color="colorful" [size]="40" presence="available" />`,
      },
      {
        path: 'persona',
        label: 'Persona',
        keywordsJa: ['ペルソナ', 'ユーザー'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/persona',
        summaryEn: 'Displays an avatar or presence badge paired with up to four lines of text.',
        summaryJa:
          'アバター（またはプレゼンスバッジのみ）と最大 4 行のテキストを組み合わせて表示します。',
        selectors: ['fui-persona'],
        keyInputs: [
          'name',
          'secondaryText',
          'tertiaryText',
          'size',
          'textPosition',
          'presence',
          'presenceOnly',
        ],
        importCode: `import { FuiPersona } from '@neko3cs/ngx-fluentui-angular/persona';`,
        templateCode: `<fui-persona name="Kevin Sturgis" secondaryText="Available" presence="available" size="medium" />`,
      },
      {
        path: 'image',
        label: 'Image',
        keywordsJa: ['画像', 'イメージ'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/image',
        summaryEn:
          'Apply fuiImage to a native img element for Fluent 2 shapes, fit modes, borders, and shadows.',
        summaryJa:
          'ネイティブの img 要素に fuiImage を適用し、形状（square / rounded / circular）・フィット方法・枠線・影を設定します。',
        selectors: ['img[fuiImage]'],
        keyInputs: ['shape', 'fit', 'bordered', 'shadow', 'block'],
        importCode: `import { FuiImage } from '@neko3cs/ngx-fluentui-angular/image';`,
        templateCode: `<img fuiImage shape="rounded" fit="cover" bordered src="avatar.png" alt="Profile" width="80" height="80" />`,
      },
      {
        path: 'card',
        label: 'Card',
        keywordsJa: ['カード'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/card',
        summaryEn:
          'Surface container with header, preview, footer, selectable/interactive states, and focusMode.',
        summaryJa:
          'ヘッダー・プレビュー・フッターを備えたカードコンテナです。選択可能状態や interactive・focusMode に対応します。',
        selectors: [
          'fui-card',
          'fui-card-header',
          'fui-card-preview',
          'fui-card-footer',
          '[fuiCardFloatingAction]',
        ],
        keyInputs: [
          'appearance',
          'orientation',
          'size',
          'interactive',
          'selectable',
          'selected',
          'focusMode',
          'disabled',
        ],
        importCode: `import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';\nimport { FuiCard, FuiCardFooter, FuiCardHeader } from '@neko3cs/ngx-fluentui-angular/card';`,
        templateCode: `<fui-card appearance="filled">\n  <fui-card-header>Project Summary</fui-card-header>\n  <p>Details go here.</p>\n  <fui-card-footer>\n    <button fuiButton appearance="primary" type="button">Open</button>\n  </fui-card-footer>\n</fui-card>`,
      },
      {
        path: 'spinner',
        label: 'Spinner',
        keywordsJa: ['スピナー', 'ローディング', '読み込み'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/spinner',
        summaryEn:
          'Indeterminate loading indicator with configurable size, label position, and delay.',
        summaryJa:
          'サイズ・ラベル配置・表示遅延（delay）を設定できる不確定ローディングインジケーターです。',
        selectors: ['fui-spinner'],
        keyInputs: ['size', 'appearance', 'label', 'labelPosition', 'delay'],
        importCode: `import { FuiSpinner } from '@neko3cs/ngx-fluentui-angular/spinner';`,
        templateCode: `<fui-spinner size="medium" label="Loading..." labelPosition="after" />`,
      },
      {
        path: 'progress',
        label: 'ProgressBar',
        keywordsJa: ['プログレスバー', '進捗'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/progress',
        summaryEn:
          'Determinate or indeterminate progress bar with semantic colors and thickness variants.',
        summaryJa:
          '確定・不確定の両方に対応したプログレスバーです。セマンティックカラーや太さを指定できます。',
        selectors: ['fui-progress-bar'],
        keyInputs: ['value', 'max', 'color', 'thickness', 'shape'],
        importCode: `import { FuiProgressBar } from '@neko3cs/ngx-fluentui-angular/progress';`,
        templateCode: `<fui-progress-bar [value]="0.65" color="brand" thickness="large" aria-label="Upload progress" />`,
      },
      {
        path: 'skeleton',
        label: 'Skeleton',
        keywordsJa: ['スケルトン', 'プレースホルダー', '読み込み'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/skeleton',
        summaryEn: 'Animated placeholder shapes shown while content is loading.',
        summaryJa:
          'コンテンツ読み込み中に表示する wave / pulse アニメーション付きプレースホルダーです。',
        selectors: ['fui-skeleton', 'fui-skeleton-item'],
        keyInputs: ['animation', 'appearance', 'shape', 'size'],
        importCode: `import { FuiSkeleton, FuiSkeletonItem } from '@neko3cs/ngx-fluentui-angular/skeleton';`,
        templateCode: `<fui-skeleton animation="wave">\n  <fui-skeleton-item shape="circle" [size]="40" />\n  <fui-skeleton-item [size]="16" />\n</fui-skeleton>`,
      },
      {
        path: 'tags',
        label: 'Tag',
        keywordsJa: ['タグ', 'タググループ', 'チップ', '削除', 'インタラクションタグ'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/tags',
        summaryEn:
          'Tag, TagGroup, and InteractionTag supporting appearances, sizes, shapes, dismissible focus restoration, and multi-selection.',
        summaryJa:
          '外観・サイズ・形状・アイコン/メディアスロット・削除時の隣タグへのフォーカス移動・複数選択に対応した Tag / TagGroup / InteractionTag です。',
        selectors: [
          'fui-tag',
          'fui-tag-group',
          'fui-interaction-tag',
          'button[fuiInteractionTagPrimary]',
          'button[fuiInteractionTagSecondary]',
          '[fuiTagIcon]',
          '[fuiTagMedia]',
          '[fuiTagSecondaryText]',
        ],
        keyInputs: [
          'appearance',
          'size',
          'shape',
          'dismissible',
          'selectable',
          'selectedValues',
          'selected',
          'disabled',
        ],
        importCode: `import { FuiTag, FuiTagGroup } from '@neko3cs/ngx-fluentui-angular/tags';`,
        templateCode: `<fui-tag-group dismissible (dismiss)="remove($event)" aria-label="Skills">\n  <fui-tag value="angular">Angular</fui-tag>\n  <fui-tag value="fluent">Fluent 2</fui-tag>\n</fui-tag-group>`,
      },
      {
        path: 'accordion',
        label: 'Accordion',
        keywordsJa: ['アコーディオン', '折りたたみ', '展開', '開閉'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/accordion',
        summaryEn:
          'Expandable and collapsible content sections supporting single or multiple open items, arrow-key header navigation, header sizes, icons, and end-aligned chevrons.',
        summaryJa:
          '単一/複数展開、全閉（collapsible）、ヘッダー間の矢印キー移動（linear / circular）、ヘッダーサイズ・アイコン・シェブロン位置に対応したアコーディオンです。',
        selectors: [
          'fui-accordion',
          'fui-accordion-item',
          'fui-accordion-header',
          'fui-accordion-panel',
          '[fuiAccordionHeaderIcon]',
          '[fuiAccordionHeaderExpandIcon]',
        ],
        keyInputs: [
          'openItems',
          'multiple',
          'collapsible',
          'navigation',
          'value',
          'disabled',
          'size',
          'expandIconPosition',
          'inline',
          'hideExpandIcon',
        ],
        importCode: `import { FuiAccordion, FuiAccordionItem, FuiAccordionHeader, FuiAccordionPanel } from '@neko3cs/ngx-fluentui-angular/accordion';`,
        templateCode: `<fui-accordion [(openItems)]="openItems" collapsible navigation="circular">\n  <fui-accordion-item value="1">\n    <fui-accordion-header>Header 1</fui-accordion-header>\n    <fui-accordion-panel>Panel 1</fui-accordion-panel>\n  </fui-accordion-item>\n</fui-accordion>`,
      },
      {
        path: 'carousel',
        label: 'Carousel',
        keywordsJa: ['カルーセル', 'スライダー', 'スライド', '自動再生'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/carousel',
        summaryEn:
          'Accessible slide carousel with circular looping, group sizing, pointer drag, autoplay with hover/focus/reduced-motion pausing, live announcements, and multiple nav layouts.',
        summaryJa:
          '循環・グループ表示・ドラッグ操作・ホバー/フォーカス/モーション軽減で停止する自動再生・ARIA 読み上げ・各種ナビゲーションレイアウトに対応したカルーセルです。',
        selectors: [
          'fui-carousel',
          'fui-carousel-viewport',
          'fui-carousel-slider',
          'fui-carousel-card',
          'fui-carousel-nav-container',
          'fui-carousel-nav',
          'button[fuiCarouselNavButton]',
          'button[fuiCarouselNavImageButton]',
          'button[fuiCarouselButton]',
          'button[fuiCarouselAutoplayButton]',
        ],
        keyInputs: [
          'activeIndex',
          'align',
          'appearance',
          'circular',
          'groupSize',
          'draggable',
          'whitespace',
          'motion',
          'autoplayInterval',
          'announcement',
          'layout',
        ],
        importCode: `import { FuiCarousel, FuiCarouselViewport, FuiCarouselSlider, FuiCarouselCard, FuiCarouselNavContainer, FuiCarouselNav, FuiCarouselButton } from '@neko3cs/ngx-fluentui-angular/carousel';`,
        templateCode: `<fui-carousel [(activeIndex)]="activeIndex" circular>\n  <fui-carousel-viewport>\n    <fui-carousel-slider>\n      <fui-carousel-card>Slide 1</fui-carousel-card>\n      <fui-carousel-card>Slide 2</fui-carousel-card>\n    </fui-carousel-slider>\n  </fui-carousel-viewport>\n  <fui-carousel-nav-container>\n    <button fuiCarouselButton navType="prev"></button>\n    <fui-carousel-nav />\n    <button fuiCarouselButton navType="next"></button>\n  </fui-carousel-nav-container>\n</fui-carousel>`,
      },
    ],
  },
  {
    title: 'Notifications & Overlays',
    titleJa: '通知・オーバーレイ',
    items: [
      {
        path: 'message-bar',
        label: 'MessageBar',
        keywordsJa: ['メッセージバー', '通知', 'アラート', 'バナー'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/message-bar',
        summaryEn:
          'Inline status banners announced to screen readers with actions and dismissal support.',
        summaryJa:
          'インライン通知バナーです。表示時にスクリーンリーダーへ読み上げられ、アクション配置や閉じる操作に対応します。',
        selectors: [
          'fui-message-bar',
          'fui-message-bar-body',
          'fui-message-bar-title',
          'fui-message-bar-actions',
          'fui-message-bar-group',
        ],
        keyInputs: ['intent', 'layout', 'shape', 'politeness'],
        importCode: `import { FuiMessageBar, FuiMessageBarBody, FuiMessageBarTitle } from '@neko3cs/ngx-fluentui-angular/message-bar';`,
        templateCode: `<fui-message-bar intent="success">\n  <fui-message-bar-body>\n    <fui-message-bar-title>Saved</fui-message-bar-title>\n    Your changes have been saved.\n  </fui-message-bar-body>\n</fui-message-bar>`,
      },
      {
        path: 'toast',
        label: 'Toast',
        keywordsJa: ['トースト', '通知', 'スナックバー'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/toast',
        summaryEn:
          'Temporary notifications dispatched with FuiToastService and rendered by fui-toaster.',
        summaryJa:
          'FuiToastService から通知を発行し、fui-toaster で画面端またはインライン領域に表示します。',
        selectors: [
          'fui-toaster',
          'fui-toast',
          'fui-toast-title',
          'fui-toast-body',
          'fui-toast-footer',
          '[fuiToastTrigger]',
        ],
        keyInputs: ['toasterId', 'position', 'limit', 'inline', 'timeout'],
        importCode: `import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';\nimport { FuiToaster, FuiToastService } from '@neko3cs/ngx-fluentui-angular/toast';`,
        templateCode: `<fui-toaster />\n<button fuiButton type="button" (click)="toast.dispatchToast('Saved!', { intent: 'success' })">\n  Show toast\n</button>`,
      },
      {
        path: 'tooltip',
        label: 'Tooltip',
        keywordsJa: ['ツールチップ', 'ヒント'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/tooltip',
        summaryEn:
          'Apply fuiTooltip to a focusable element; shown on hover/focus and dismissed with Escape.',
        summaryJa:
          'フォーカス可能な要素に fuiTooltip を付与します。ホバーやフォーカスで表示され、Escape キーで閉じます。',
        selectors: ['[fuiTooltip]'],
        keyInputs: [
          'fuiTooltip',
          'fuiTooltipRelationship',
          'fuiTooltipAppearance',
          'fuiTooltipPositioning',
          'fuiTooltipWithArrow',
        ],
        importCode: `import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';\nimport { FuiTooltip } from '@neko3cs/ngx-fluentui-angular/tooltip';`,
        templateCode: `<button fuiButton type="button" fuiTooltip="Saves a copy locally" fuiTooltipRelationship="description" fuiTooltipWithArrow>\n  Save\n</button>`,
      },
      {
        path: 'popover',
        label: 'Popover',
        keywordsJa: ['ポップオーバー', 'ポップアップ'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/popover',
        summaryEn:
          'Anchored overlay combining fuiPopoverTrigger and ng-template[fuiPopoverSurface] inside fui-popover.',
        summaryJa:
          'fuiPopoverTrigger と ng-template[fuiPopoverSurface] を組み合わせてトリガー付近にコンテンツを表示するオーバーレイです。',
        selectors: ['fui-popover', '[fuiPopoverTrigger]', 'ng-template[fuiPopoverSurface]'],
        keyInputs: [
          'open',
          'appearance',
          'size',
          'positioning',
          'withArrow',
          'trapFocus',
          'openOnHover',
          'inline',
          'coverTarget',
        ],
        importCode: `import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';\nimport { FuiPopover, FuiPopoverSurface, FuiPopoverTrigger } from '@neko3cs/ngx-fluentui-angular/popover';`,
        templateCode: `<fui-popover withArrow positioning="below-start">\n  <button fuiButton type="button" fuiPopoverTrigger>Open popover</button>\n  <ng-template fuiPopoverSurface aria-label="Details">Popover content</ng-template>\n</fui-popover>`,
      },
      {
        path: 'dialog',
        label: 'Dialog',
        keywordsJa: ['ダイアログ', 'モーダル'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/dialog',
        summaryEn:
          'Modal, non-modal, and alert dialogs with focus trapping, nested dialogs, and cancelable beforeOpenChange.',
        summaryJa:
          'modal / non-modal / alert に対応したダイアログです。フォーカストラップ・入れ子表示・beforeOpenChange によるクローズ抑止を備えます。',
        selectors: [
          'fui-dialog',
          '[fuiDialogTrigger]',
          'ng-template[fuiDialogSurface]',
          'fui-dialog-body',
          'fui-dialog-title',
          'fui-dialog-content',
          'fui-dialog-actions',
        ],
        keyInputs: ['open', 'modalType', 'unmountOnClose'],
        importCode: `import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';\nimport { FuiDialog, FuiDialogActions, FuiDialogBody, FuiDialogContent, FuiDialogSurface, FuiDialogTitle, FuiDialogTrigger } from '@neko3cs/ngx-fluentui-angular/dialog';`,
        templateCode: `<fui-dialog>\n  <button fuiButton appearance="primary" type="button" fuiDialogTrigger>Open dialog</button>\n  <ng-template fuiDialogSurface>\n    <fui-dialog-body>\n      <fui-dialog-title>Confirm</fui-dialog-title>\n      <fui-dialog-content>Are you sure?</fui-dialog-content>\n      <fui-dialog-actions>\n        <button fuiButton type="button" fuiDialogTrigger>Close</button>\n      </fui-dialog-actions>\n    </fui-dialog-body>\n  </ng-template>\n</fui-dialog>`,
      },
      {
        path: 'drawer',
        label: 'Drawer',
        keywordsJa: ['ドロワー', 'サイドパネル', 'シート'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/drawer',
        summaryEn:
          'Overlay and inline slide-out panels (fui-overlay-drawer, fui-inline-drawer, and switchable fui-drawer).',
        summaryJa:
          'オーバーレイ表示（fui-overlay-drawer）、インライン表示（fui-inline-drawer）、および動的に切り替えられる fui-drawer を提供します。',
        selectors: [
          'fui-overlay-drawer',
          'fui-inline-drawer',
          'fui-drawer',
          'ng-template[fuiDrawerContent]',
          'fui-drawer-header',
          'fui-drawer-header-title',
          'fui-drawer-body',
          'fui-drawer-footer',
        ],
        keyInputs: ['open', 'position', 'size', 'type', 'separator', 'mountNode', 'unmountOnClose'],
        importCode: `import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';\nimport { FuiDialogTrigger, FuiDrawerBody, FuiDrawerContent, FuiDrawerHeader, FuiDrawerHeaderTitle, FuiOverlayDrawer } from '@neko3cs/ngx-fluentui-angular/drawer';`,
        templateCode: `<fui-overlay-drawer position="end" size="small">\n  <button fuiButton type="button" fuiDialogTrigger>Open drawer</button>\n  <ng-template fuiDrawerContent>\n    <fui-drawer-header><fui-drawer-header-title>Settings</fui-drawer-header-title></fui-drawer-header>\n    <fui-drawer-body>Drawer body content</fui-drawer-body>\n  </ng-template>\n</fui-overlay-drawer>`,
      },
      {
        path: 'teaching-popover',
        label: 'TeachingPopover',
        keywordsJa: ['ティーチングポップオーバー', 'オンボーディング', 'チュートリアル', '案内'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/teaching-popover',
        summaryEn:
          'Onboarding and feature-coaching popover extending FuiPopover with brand appearance, media aspect ratios, and multi-step carousel walkthroughs.',
        summaryJa:
          'FuiPopover を拡張したオンボーディング・機能案内ポップオーバーです。brand 外観、mediaLength、複数ステップのカルーセル案内とページ数表示に対応します。',
        selectors: [
          'fui-teaching-popover',
          '[fuiTeachingPopoverTrigger]',
          'ng-template[fuiTeachingPopoverSurface]',
          'fui-teaching-popover-header',
          'fui-teaching-popover-title',
          'fui-teaching-popover-body',
          'fui-teaching-popover-footer',
          'fui-teaching-popover-carousel',
          'fui-teaching-popover-carousel-card',
          'fui-teaching-popover-carousel-nav',
          'button[fuiTeachingPopoverCarouselNavButton]',
          'fui-teaching-popover-carousel-page-count',
          'fui-teaching-popover-carousel-footer',
          'button[fuiTeachingPopoverCarouselFooterButton]',
        ],
        keyInputs: [
          'open',
          'appearance',
          'positioning',
          'withArrow',
          'mediaLength',
          'footerLayout',
          'initialStepText',
          'finalStepText',
          'layout',
        ],
        importCode: `import { FuiTeachingPopover, FuiTeachingPopoverTrigger, FuiTeachingPopoverSurface, FuiTeachingPopoverHeader, FuiTeachingPopoverTitle, FuiTeachingPopoverBody, FuiTeachingPopoverFooter } from '@neko3cs/ngx-fluentui-angular/teaching-popover';`,
        templateCode: `<fui-teaching-popover>\n  <button fuiButton type="button" fuiTeachingPopoverTrigger>Open tips</button>\n  <ng-template fuiTeachingPopoverSurface>\n    <fui-teaching-popover-header>Tips</fui-teaching-popover-header>\n    <fui-teaching-popover-title>New feature</fui-teaching-popover-title>\n    <fui-teaching-popover-body>Explore what's new.</fui-teaching-popover-body>\n    <fui-teaching-popover-footer primary="Got it" />\n  </ng-template>\n</fui-teaching-popover>`,
      },
    ],
  },
  {
    title: 'Navigation & Menus',
    titleJa: 'ナビゲーション・メニュー',
    items: [
      {
        path: 'breadcrumb',
        label: 'Breadcrumb',
        keywordsJa: ['パンくず', 'パンくずリスト'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/breadcrumb',
        summaryEn:
          'Hierarchical navigation trail linking to parent pages with tab or arrow focus modes.',
        summaryJa:
          '親ページへの階層リンクを表示するパンくずリストです。Tab / 矢印キーによるフォーカス移動モードに対応します。',
        selectors: [
          'fui-breadcrumb',
          'li[fuiBreadcrumbItem]',
          'li[fuiBreadcrumbDivider]',
          '[fuiBreadcrumbButton]',
        ],
        keyInputs: ['size', 'focusMode', 'current'],
        importCode: `import { RouterLink } from '@angular/router';\nimport { FuiBreadcrumb, FuiBreadcrumbButton, FuiBreadcrumbDivider, FuiBreadcrumbItem } from '@neko3cs/ngx-fluentui-angular/breadcrumb';`,
        templateCode: `<fui-breadcrumb aria-label="Breadcrumb">\n  <li fuiBreadcrumbItem><a fuiBreadcrumbButton routerLink="/">Home</a></li>\n  <li fuiBreadcrumbDivider></li>\n  <li fuiBreadcrumbItem><a fuiBreadcrumbButton current>Details</a></li>\n</fui-breadcrumb>`,
      },
      {
        path: 'tabs',
        label: 'TabList',
        keywordsJa: ['タブ', 'タブリスト'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/tabs',
        summaryEn: 'Horizontal or vertical tab lists with subtle, circular, and icon variants.',
        summaryJa:
          '水平・垂直レイアウトや subtle / circular 外観・アイコン付きタブに対応した TabList コンポーネントです。',
        selectors: ['fui-tab-list', 'button[fuiTab]', '[fuiTabIcon]'],
        keyInputs: [
          'selectedValue',
          'appearance',
          'size',
          'vertical',
          'selectTabOnFocus',
          'disabled',
        ],
        importCode: `import { FuiTab, FuiTabList } from '@neko3cs/ngx-fluentui-angular/tabs';`,
        templateCode: `<fui-tab-list [(selectedValue)]="selected" aria-label="Sections">\n  <button fuiTab value="overview">Overview</button>\n  <button fuiTab value="settings">Settings</button>\n</fui-tab-list>`,
      },
      {
        path: 'menu',
        label: 'Menu',
        keywordsJa: ['メニュー', 'コンテキストメニュー', 'ドロップダウンメニュー'],
        entryPoint: '@neko3cs/ngx-fluentui-angular/menu',
        summaryEn:
          'Action menus with submenus, checkboxes, radios, switches, split groups, hover/context triggers, and safeZone.',
        summaryJa:
          'サブメニュー・チェックボックス・ラジオ・スイッチ項目・スプリットグループ・ホバー/右クリック起動・safeZone に対応したメニューコンポーネントです。',
        selectors: [
          'fui-menu',
          '[fuiMenuTrigger]',
          'ng-template[fuiMenuPopover]',
          'fui-menu-list',
          'fui-menu-item',
          'a[fuiMenuItem]',
          'fui-menu-item-checkbox',
          'fui-menu-item-radio',
          'fui-menu-item-switch',
          'fui-menu-divider',
        ],
        keyInputs: [
          'open',
          'checkedValues',
          'openOnHover',
          'openOnContext',
          'inline',
          'safeZone',
          'hasIcons',
          'hasCheckmarks',
        ],
        importCode: `import { FuiMenuButton } from '@neko3cs/ngx-fluentui-angular/button';\nimport { FuiMenu, FuiMenuItem, FuiMenuList, FuiMenuPopover, FuiMenuTrigger } from '@neko3cs/ngx-fluentui-angular/menu';`,
        templateCode: `<fui-menu>\n  <button fuiMenuButton type="button" fuiMenuTrigger>File</button>\n  <ng-template fuiMenuPopover>\n    <fui-menu-list>\n      <fui-menu-item>New</fui-menu-item>\n      <fui-menu-item>Open</fui-menu-item>\n    </fui-menu-list>\n  </ng-template>\n</fui-menu>`,
      },
    ],
  },
];

export const COMPONENT_DOCS_BY_PATH: Readonly<Record<string, ComponentDocItem>> =
  Object.fromEntries(
    COMPONENT_CATEGORIES.flatMap((category) => category.items.map((item) => [item.path, item])),
  );
