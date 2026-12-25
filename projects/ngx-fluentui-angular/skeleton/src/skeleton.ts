import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';

/** Animation for {@link FuiSkeleton}, matching `@fluentui/react-components` v9. */
export type FuiSkeletonAnimation = 'wave' | 'pulse';

/** Color variant for {@link FuiSkeleton}. */
export type FuiSkeletonAppearance = 'opaque' | 'translucent';

/** Shape variant for {@link FuiSkeletonItem}. */
export type FuiSkeletonItemShape = 'rectangle' | 'square' | 'circle';

/** Height (and width, unless a rectangle) in pixels for {@link FuiSkeletonItem}. */
export type FuiSkeletonItemSize =
  | 8
  | 12
  | 14
  | 16
  | 20
  | 22
  | 24
  | 28
  | 32
  | 36
  | 40
  | 48
  | 52
  | 56
  | 64
  | 72
  | 92
  | 96
  | 120
  | 128;

/**
 * Fluent 2 Skeleton following `@fluentui/react-components` v9: a placeholder for content being
 * loaded, made of `<fui-skeleton-item>` elements in any layout.
 */
@Component({
  selector: 'fui-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './skeleton.css',
  templateUrl: './skeleton.html',
  host: {
    class: 'fui-skeleton',
    role: 'progressbar',
    'aria-busy': 'true',
    '[attr.aria-label]': 'ariaLabel()',
  },
})
export class FuiSkeleton {
  /** Animation of the items. Defaults to `'wave'`. */
  readonly animation = input<FuiSkeletonAnimation>('wave');

  /** Color of the items. Use `'translucent'` on colored backgrounds. Defaults to `'opaque'`. */
  readonly appearance = input<FuiSkeletonAppearance>('opaque');

  /** Accessible label. Defaults to `'Loading Content'`. */
  readonly ariaLabel = input<string>('Loading Content', { alias: 'aria-label' });
}

/** Placeholder shape inside {@link FuiSkeleton}. */
@Component({
  selector: 'fui-skeleton-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './skeleton.css',
  templateUrl: './skeleton.html',
  host: {
    '[class]': "'fui-skeleton-item fui-skeleton-item--' + shape()",
    '[class.fui-skeleton-item--pulse]': "resolvedAnimation() === 'pulse'",
    '[class.fui-skeleton-item--translucent]': "resolvedAppearance() === 'translucent'",
    '[style.--fui-skeleton-item-size]': "size() + 'px'",
  },
})
export class FuiSkeletonItem {
  private readonly skeleton = inject(FuiSkeleton, { optional: true });

  /** Shape. Defaults to `'rectangle'`. */
  readonly shape = input<FuiSkeletonItemShape>('rectangle');

  /** Size in pixels. Defaults to `16`. */
  readonly size = input<FuiSkeletonItemSize>(16);

  /** Animation. Defaults to the one of the enclosing `<fui-skeleton>`. */
  readonly animation = input<FuiSkeletonAnimation | undefined>(undefined);

  /** Color. Defaults to the one of the enclosing `<fui-skeleton>`. */
  readonly appearance = input<FuiSkeletonAppearance | undefined>(undefined);

  protected readonly resolvedAnimation = computed(
    () => this.animation() ?? this.skeleton?.animation() ?? 'wave',
  );
  protected readonly resolvedAppearance = computed(
    () => this.appearance() ?? this.skeleton?.appearance() ?? 'opaque',
  );
}
