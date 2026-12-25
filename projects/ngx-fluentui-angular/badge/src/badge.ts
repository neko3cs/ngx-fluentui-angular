import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  numberAttribute,
} from '@angular/core';

/** Visual appearance for {@link FuiBadge}, matching `@fluentui/react-components` v9. */
export type FuiBadgeAppearance = 'filled' | 'ghost' | 'outline' | 'tint';

/** Color variant for {@link FuiBadge}. */
export type FuiBadgeColor =
  | 'brand'
  | 'danger'
  | 'important'
  | 'informative'
  | 'severe'
  | 'subtle'
  | 'success'
  | 'warning';

/** Shape variant for {@link FuiBadge}. */
export type FuiBadgeShape = 'circular' | 'rounded' | 'square';

/** Size variant shared by the badge components. */
export type FuiBadgeSize = 'tiny' | 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large';

/** Color variant for {@link FuiCounterBadge}. */
export type FuiCounterBadgeColor = 'brand' | 'danger' | 'important' | 'informative';

/** Marks an element to be projected into the icon slot of {@link FuiBadge}. */
@Directive({ selector: '[fuiBadgeIcon]' })
export class FuiBadgeIcon {}

/**
 * Fluent 2 Badge following `@fluentui/react-components` v9. A badge is plain text for assistive
 * technologies; describe its meaning on the element it belongs to when the text is not enough.
 */
@Component({
  selector: 'fui-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './badge.css',
  templateUrl: './badge.html',
  host: {
    '[class]': 'classes()',
    '[class.fui-badge--icon-after]': "iconPosition() === 'after'",
  },
})
export class FuiBadge {
  /** Visual appearance. Defaults to `'filled'`. */
  readonly appearance = input<FuiBadgeAppearance>('filled');

  /** Color. Defaults to `'brand'`. */
  readonly color = input<FuiBadgeColor>('brand');

  /** Shape. Defaults to `'circular'`. */
  readonly shape = input<FuiBadgeShape>('circular');

  /** Size. Defaults to `'medium'`. `'tiny'` and `'extra-small'` do not fit text. */
  readonly size = input<FuiBadgeSize>('medium');

  /** Position of the `[fuiBadgeIcon]` slot. Defaults to `'before'`. */
  readonly iconPosition = input<'before' | 'after'>('before');

  protected readonly classes = computed(
    () =>
      `fui-badge fui-badge--${this.appearance()} fui-badge--${this.appearance()}-${this.color()} ` +
      `fui-badge--${this.shape()} fui-badge--${this.size()}`,
  );
}

/** Fluent 2 CounterBadge following `@fluentui/react-components` v9. Hidden while `count` is 0. */
@Component({
  selector: 'fui-counter-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './badge.css',
  templateUrl: './counter-badge.html',
  host: {
    '[class]': 'classes()',
    '[class.fui-badge--dot]': 'dot()',
    '[attr.hidden]': "count() === 0 && !showZero() && !dot() ? '' : null",
  },
})
export class FuiCounterBadge {
  /** Number to display. */
  readonly count = input(0, { transform: numberAttribute });

  /** Largest number displayed as is; larger ones are shown as e.g. `99+`. Defaults to `99`. */
  readonly overflowCount = input(99, { transform: numberAttribute });

  /** Shows the badge even while `count` is 0. */
  readonly showZero = input(false, { transform: booleanAttribute });

  /** Shows a dot instead of the number. */
  readonly dot = input(false, { transform: booleanAttribute });

  /** Visual appearance. Defaults to `'filled'`. */
  readonly appearance = input<'filled' | 'ghost'>('filled');

  /** Color. Defaults to `'brand'`. */
  readonly color = input<FuiCounterBadgeColor>('brand');

  /** Shape. Defaults to `'circular'`. */
  readonly shape = input<'circular' | 'rounded'>('circular');

  /** Size. Defaults to `'medium'`. */
  readonly size = input<FuiBadgeSize>('medium');

  protected readonly text = computed(() => {
    if (this.dot()) {
      return '';
    }
    return this.count() > this.overflowCount() ? `${this.overflowCount()}+` : `${this.count()}`;
  });

  protected readonly classes = computed(
    () =>
      `fui-badge fui-counter-badge fui-badge--${this.appearance()} ` +
      `fui-badge--${this.appearance()}-${this.color()} ` +
      `fui-badge--${this.shape()} fui-badge--${this.size()}`,
  );
}
