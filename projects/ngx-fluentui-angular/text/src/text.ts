import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';

/** Font family for {@link FuiText}, matching `@fluentui/react-components` v9. */
export type FuiTextFont = 'base' | 'numeric' | 'monospace';

/** Font size step (font size and line height) for {@link FuiText}. */
export type FuiTextSize = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 1000;

/** Font weight for {@link FuiText}. */
export type FuiTextWeight = 'regular' | 'medium' | 'semibold' | 'bold';

/** Text alignment for {@link FuiText}. */
export type FuiTextAlign = 'start' | 'center' | 'end' | 'justify';

/** Typography presets, equivalent to the React v9 components `Caption1`, `Body1`, `Title1`, etc. */
export type FuiTextPreset =
  | 'caption2'
  | 'caption2Strong'
  | 'caption1'
  | 'caption1Strong'
  | 'caption1Stronger'
  | 'body1'
  | 'body1Strong'
  | 'body1Stronger'
  | 'body2'
  | 'subtitle2'
  | 'subtitle2Stronger'
  | 'subtitle1'
  | 'title3'
  | 'title2'
  | 'title1'
  | 'largeTitle'
  | 'display';

const PRESETS: Record<FuiTextPreset, readonly [FuiTextSize, FuiTextWeight]> = {
  caption2: [100, 'regular'],
  caption2Strong: [100, 'semibold'],
  caption1: [200, 'regular'],
  caption1Strong: [200, 'semibold'],
  caption1Stronger: [200, 'bold'],
  body1: [300, 'regular'],
  body1Strong: [300, 'semibold'],
  body1Stronger: [300, 'bold'],
  body2: [400, 'regular'],
  subtitle2: [400, 'semibold'],
  subtitle2Stronger: [400, 'bold'],
  subtitle1: [500, 'semibold'],
  title3: [600, 'semibold'],
  title2: [700, 'semibold'],
  title1: [800, 'semibold'],
  largeTitle: [900, 'semibold'],
  display: [1000, 'semibold'],
};

/**
 * Fluent 2 Text following `@fluentui/react-components` v9. Apply it to the element with the right
 * semantics (`<span fuiText>`, `<p fuiText>`, `<h1 fuiText preset="title1">`, ...).
 */
@Component({
  selector: '[fuiText]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './text.css',
  templateUrl: './text.html',
  host: {
    '[class]': 'classes()',
    '[class.fui-text--italic]': 'italic()',
    '[class.fui-text--underline]': 'underline()',
    '[class.fui-text--strikethrough]': 'strikethrough()',
    '[class.fui-text--truncate]': 'truncate()',
    '[class.fui-text--nowrap]': '!wrap()',
    '[class.fui-text--block]': 'block()',
  },
})
export class FuiText {
  /** Typography preset providing the size and weight. `size` and `weight` take precedence. */
  readonly preset = input<FuiTextPreset>('body1');

  /** Font size step. Defaults to the size of `preset`. */
  readonly size = input<FuiTextSize | undefined>(undefined);

  /** Font weight. Defaults to the weight of `preset`. */
  readonly weight = input<FuiTextWeight | undefined>(undefined);

  /** Font family. Defaults to `'base'`. */
  readonly font = input<FuiTextFont>('base');

  /** Text alignment. Defaults to `'start'`. */
  readonly align = input<FuiTextAlign>('start');

  readonly italic = input(false, { transform: booleanAttribute });
  readonly underline = input(false, { transform: booleanAttribute });
  readonly strikethrough = input(false, { transform: booleanAttribute });

  /** Truncates overflowing text with an ellipsis. Combine it with `block` and `[wrap]="false"`. */
  readonly truncate = input(false, { transform: booleanAttribute });

  /** Wraps the text on overflow. Defaults to `true`. */
  readonly wrap = input(true, { transform: booleanAttribute });

  /** Displays the text as a block. */
  readonly block = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(() => {
    const [size, weight] = PRESETS[this.preset()];
    return [
      'fui-text',
      `fui-text--size-${this.size() ?? size}`,
      `fui-text--${this.weight() ?? weight}`,
      `fui-text--font-${this.font()}`,
      `fui-text--align-${this.align()}`,
    ].join(' ');
  });
}
