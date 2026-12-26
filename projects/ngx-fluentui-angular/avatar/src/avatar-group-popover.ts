import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  contentChildren,
  inject,
  input,
  model,
} from '@angular/core';
import {
  FuiPopover,
  FuiPopoverSurface,
  FuiPopoverTrigger,
} from '@neko3cs/ngx-fluentui-angular/popover';
import { FuiTooltip } from '@neko3cs/ngx-fluentui-angular/tooltip';
import { AVATAR_GROUP_OVERFLOW, FuiAvatarGroup, FuiAvatarGroupItem } from './avatar-group';
import { getFontStep, getIconSize } from './avatar-utils';

/** What the button of {@link FuiAvatarGroupPopover} shows. */
export type FuiAvatarGroupPopoverIndicator = 'count' | 'icon';

/**
 * Fluent 2 AvatarGroupPopover following `@fluentui/react-components` v9. The last child of a
 * `FuiAvatarGroup`: a button that lists the `<fui-avatar-group-item>` inside it in a popover. In the
 * `pie` layout, it covers the whole group, so it should contain all members.
 */
@Component({
  selector: 'fui-avatar-group-popover',
  imports: [FuiPopover, FuiPopoverSurface, FuiPopoverTrigger, FuiTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './avatar-group-popover.css',
  templateUrl: './avatar-group-popover.html',
  providers: [
    { provide: AVATAR_GROUP_OVERFLOW, useFactory: () => inject(FuiAvatarGroupPopover).open },
  ],
  host: {
    class: 'fui-avatar-group-popover',
    '[style.--fui-avatar-group-popover-border-width]': 'metrics().borderWidth',
    '[style.--fui-avatar-group-popover-font-size]': 'metrics().fontSize',
    '[style.--fui-avatar-group-popover-line-height]': 'metrics().lineHeight',
    '[style.--fui-avatar-group-popover-icon-size]': 'metrics().iconSize',
  },
})
export class FuiAvatarGroupPopover {
  protected readonly group = inject(FuiAvatarGroup);
  private readonly items = contentChildren(FuiAvatarGroupItem, { descendants: true });

  /** Whether the popover is open (two-way bindable). */
  readonly open = model(false);

  /**
   * What the button shows. Defaults to `'icon'` in groups with a `size` below 24, else `'count'`.
   * Nothing is shown in the `pie` layout.
   */
  readonly indicator = input<FuiAvatarGroupPopoverIndicator | undefined>(undefined);

  /** Number of members to show in the button. Defaults to the number of items. */
  readonly count = input<number | undefined>(undefined);

  /** Tooltip and accessible name of the button. Defaults to `'View more people.'`. */
  readonly triggerLabel = input<string>('View more people.');

  /** Accessible name of the popover. Defaults to `'Overflow'`. */
  readonly surfaceLabel = input<string>('Overflow');

  protected readonly resolvedIndicator = computed(() =>
    this.group.layout() === 'pie'
      ? null
      : (this.indicator() ?? (this.group.size() < 24 ? 'icon' : 'count')),
  );
  protected readonly countText = computed(() => {
    const count = this.count() ?? this.items().length;
    return count > 99 ? '99+' : `+${count}`;
  });

  protected readonly metrics = computed(() => {
    const size = this.group.size();
    const border = size < 36 ? 'Thin' : size < 56 ? 'Thick' : size < 72 ? 'Thicker' : 'Thickest';
    const fontStep = getFontStep(size);
    return {
      borderWidth: `var(--strokeWidth${border})`,
      fontSize: `var(--fontSizeBase${fontStep})`,
      lineHeight: `var(--lineHeightBase${fontStep})`,
      iconSize: `${getIconSize(size)}px`,
    };
  });
}
