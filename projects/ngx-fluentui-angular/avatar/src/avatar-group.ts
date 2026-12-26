import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  type Signal,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { FuiAvatar, type FuiAvatarColor, type FuiAvatarSize } from './avatar';

/** Layout for {@link FuiAvatarGroup}, matching `@fluentui/react-components` v9. */
export type FuiAvatarGroupLayout = 'spread' | 'stack' | 'pie';

/**
 * Whether the popover is open. Provided to the items that `FuiAvatarGroupPopover` lists with their
 * names.
 * @internal
 */
export const AVATAR_GROUP_OVERFLOW = new InjectionToken<Signal<boolean>>('AVATAR_GROUP_OVERFLOW');

/**
 * Fluent 2 AvatarGroup following `@fluentui/react-components` v9. Declare its members with
 * `<fui-avatar-group-item>`. The `pie` layout shows the first three. Give the group an `aria-label`.
 * Members that do not fit go into a `<fui-avatar-group-popover>` at the end.
 */
@Component({
  selector: 'fui-avatar-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './avatar-group.html',
  host: {
    role: 'group',
    '[class]': "'fui-avatar-group fui-avatar-group--' + layout()",
    '[style.--fui-avatar-group-size]': "size() + 'px'",
    '[style.--fui-avatar-group-gap]': 'gap()',
    '[style.--fui-avatar-group-divider]': 'divider()',
  },
})
export class FuiAvatarGroup {
  /** Layout. Defaults to `'spread'`. */
  readonly layout = input<FuiAvatarGroupLayout>('spread');

  /** Size of the avatars in pixels. Defaults to `32`. */
  readonly size = input<FuiAvatarSize>(32);

  protected readonly gap = computed(() => {
    const size = this.size();
    if (this.layout() === 'stack') {
      const token = size < 24 ? 'XXS' : size < 48 ? 'XS' : size < 96 ? 'S' : 'L';
      return `calc(-1 * var(--spacingHorizontal${token}))`;
    }
    const token = size < 20 ? 'S' : size < 32 ? 'MNudge' : size < 64 ? 'L' : 'XL';
    return `var(--spacingHorizontal${token})`;
  });

  protected readonly divider = computed(() => {
    const size = this.size();
    return `var(--strokeWidth${size < 56 ? 'Thick' : size < 72 ? 'Thicker' : 'Thickest'})`;
  });
}

/**
 * Member of {@link FuiAvatarGroup}, rendered as a `FuiAvatar` with the size of the group. In a
 * `FuiAvatarGroupPopover`, it is a list item with the name next to the avatar.
 */
@Component({
  selector: 'fui-avatar-group-item',
  imports: [FuiAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './avatar-group-item.html',
  host: {
    class: 'fui-avatar-group-item',
    '[class.fui-avatar-group-item--overflow]': 'isOverflow',
    '[attr.role]': "isOverflow ? 'listitem' : null",
  },
})
export class FuiAvatarGroupItem {
  private readonly group = inject(FuiAvatarGroup);
  private readonly isPopoverOpen = inject(AVATAR_GROUP_OVERFLOW, { optional: true });
  protected readonly isOverflow = this.isPopoverOpen !== null;
  /** Items are created before the popover opens, but should not load their images until then. */
  protected readonly isRendered = computed(() => this.isPopoverOpen?.() ?? true);
  protected readonly size = computed(() => (this.isOverflow ? 24 : this.group.size()));

  /** Name of the person or entity. */
  readonly name = input<string>('');

  /** Image URL. */
  readonly image = input<string | null | undefined>(undefined);

  /** Color. Defaults to `'colorful'`. */
  readonly color = input<FuiAvatarColor>('colorful');
}
