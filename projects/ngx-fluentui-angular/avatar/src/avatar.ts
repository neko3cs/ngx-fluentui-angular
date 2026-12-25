import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import {
  type FuiBadgeSize,
  FuiPresenceBadge,
  type FuiPresenceStatus,
  getPresenceLabel,
} from '@neko3cs/ngx-fluentui-angular/badge';
import { AVATAR_COLORS, getColorFor, getInitials } from './avatar-utils';

/** Size in pixels for {@link FuiAvatar}, matching `@fluentui/react-components` v9. */
export type FuiAvatarSize = 16 | 20 | 24 | 28 | 32 | 36 | 40 | 48 | 56 | 64 | 72 | 96 | 120 | 128;

/** Shape variant for {@link FuiAvatar}. */
export type FuiAvatarShape = 'circular' | 'square';

/** Color variant for {@link FuiAvatar}. `'colorful'` picks a color from the name. */
export type FuiAvatarColor = 'neutral' | 'brand' | 'colorful' | (typeof AVATAR_COLORS)[number];

/** Whether the person is e.g. speaking (`'active'`) or silent (`'inactive'`). */
export type FuiAvatarActive = 'active' | 'inactive' | 'unset';

/** Decoration of an active {@link FuiAvatar}. */
export type FuiAvatarActiveAppearance = 'ring' | 'shadow' | 'ring-shadow';

/** Marks an icon shown by {@link FuiAvatar} when there is no image and no initials. */
@Directive({ selector: '[fuiAvatarIcon]' })
export class FuiAvatarIcon {}

/** Returns the entry of the first `[limit, value]` whose limit is at least `size`. */
const step = <V>(size: number, steps: readonly (readonly [number, V])[]): V =>
  steps.find(([limit]) => size <= limit)![1];

const pascalCase = (color: string): string =>
  color.replace(/(^|-)(\w)/g, (_, _dash, letter: string) => letter.toUpperCase());

/**
 * Fluent 2 Avatar following `@fluentui/react-components` v9. Shows the image, else the initials of
 * `name`, else an icon, with an optional presence badge.
 */
@Component({
  selector: 'fui-avatar',
  imports: [FuiPresenceBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './avatar.css',
  templateUrl: './avatar.html',
  host: {
    class: 'fui-avatar',
    '[class.fui-avatar--active]': "active() === 'active'",
    '[class.fui-avatar--inactive]': "active() === 'inactive'",
    '[class.fui-avatar--ring]': "active() !== 'unset' && activeAppearance() !== 'shadow'",
    '[class.fui-avatar--shadow]': "active() !== 'unset' && activeAppearance() !== 'ring'",
    '[style.--fui-avatar-size]': "size() + 'px'",
    '[style.--fui-avatar-font-size]': 'metrics().fontSize',
    '[style.--fui-avatar-icon-size]': 'metrics().iconSize',
    '[style.--fui-avatar-radius]': 'metrics().radius',
    '[style.--fui-avatar-ring-width]': 'metrics().ringWidth',
    '[style.--fui-avatar-shadow]': 'metrics().shadow',
    '[style.--fui-avatar-foreground]': 'colors().foreground',
    '[style.--fui-avatar-background]': 'colors().background',
    '[style.--fui-avatar-ring-color]': 'colors().ring',
    '[attr.role]': "label() ? 'img' : null",
    '[attr.aria-label]': 'label() || null',
  },
})
export class FuiAvatar {
  private readonly directionality = inject(Directionality);
  protected readonly customIcon = contentChild(FuiAvatarIcon);

  /** Name of the person or entity. Provides the initials and the accessible label. */
  readonly name = input<string>('');

  /** Image URL. Falls back to the initials when it cannot be loaded. */
  readonly image = input<string | null | undefined>(undefined);

  /** Custom initials. Defaults to initials generated from `name`. */
  readonly initials = input<string | undefined>(undefined);

  /** Size in pixels. Defaults to `32`. */
  readonly size = input<FuiAvatarSize>(32);

  /** Shape. Defaults to `'circular'`. */
  readonly shape = input<FuiAvatarShape>('circular');

  /** Color. Defaults to `'neutral'`. */
  readonly color = input<FuiAvatarColor>('neutral');

  /** Text that `color="colorful"` picks the color from. Defaults to `name`. */
  readonly idForColor = input<string | undefined>(undefined);

  /** Presence status shown as a badge. */
  readonly presence = input<FuiPresenceStatus | undefined>(undefined);

  /** Shows the out-of-office variant of the presence badge. */
  readonly outOfOffice = input(false, { transform: booleanAttribute });

  /** Active state. Defaults to `'unset'`. */
  readonly active = input<FuiAvatarActive>('unset');

  /** Decoration used while active. Defaults to `'ring'`. */
  readonly activeAppearance = input<FuiAvatarActiveAppearance>('ring');

  /** Accessible label. Defaults to `name` followed by the presence. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  protected readonly imageFailed = linkedSignal({ source: this.image, computation: () => false });

  protected readonly label = computed(() => {
    const presence = this.presence();
    const status = presence ? getPresenceLabel(presence, this.outOfOffice()) : '';
    return this.ariaLabel() ?? [this.name(), status].filter(Boolean).join(' ');
  });

  protected readonly resolvedInitials = computed(
    () =>
      this.initials() ??
      getInitials(this.name(), this.directionality.valueSignal() === 'rtl', this.size() <= 16),
  );

  protected readonly badgeSize = computed<FuiBadgeSize>(() =>
    step<FuiBadgeSize>(this.size(), [
      [24, 'tiny'],
      [36, 'extra-small'],
      [48, 'small'],
      [56, 'medium'],
      [72, 'large'],
      [128, 'extra-large'],
    ]),
  );

  protected readonly metrics = computed(() => {
    const size = this.size();
    const fontStep = step(size, [
      [24, 100],
      [28, 200],
      [40, 300],
      [56, 400],
      [96, 500],
      [128, 600],
    ]);
    const iconSize = step(size, [
      [16, 12],
      [24, 16],
      [40, 20],
      [48, 24],
      [56, 28],
      [72, 32],
      [128, 48],
    ]);
    const radius = step(size, [
      [24, 'Small'],
      [48, 'Medium'],
      [72, 'Large'],
      [128, 'XLarge'],
    ]);
    const ringWidth = step(size, [
      [48, 'Thick'],
      [64, 'Thicker'],
      [128, 'Thickest'],
    ]);
    const shadow = step(size, [
      [28, 4],
      [48, 8],
      [64, 16],
      [128, 28],
    ]);
    return {
      fontSize: `var(--fontSizeBase${fontStep})`,
      iconSize: `${iconSize}px`,
      radius: `var(--borderRadius${this.shape() === 'circular' ? 'Circular' : radius})`,
      ringWidth: `var(--strokeWidth${ringWidth})`,
      shadow: `var(--shadow${shadow})`,
    };
  });

  protected readonly colors = computed(() => {
    const color = this.color();
    if (color === 'neutral') {
      return {
        foreground: 'var(--colorNeutralForeground3)',
        background: 'var(--colorNeutralBackground6)',
        ring: 'var(--colorBrandStroke1)',
      };
    }
    if (color === 'brand') {
      return {
        foreground: 'var(--colorNeutralForegroundStaticInverted)',
        background: 'var(--colorBrandBackgroundStatic)',
        ring: 'var(--colorBrandStroke1)',
      };
    }
    const named = color === 'colorful' ? getColorFor(this.idForColor() ?? this.name()) : color;
    const token = `--colorPalette${pascalCase(named)}`;
    return {
      foreground: `var(${token}Foreground2)`,
      background: `var(${token}Background2)`,
      ring: `var(${token}BorderActive)`,
    };
  });
}
