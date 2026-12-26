import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  FuiAvatarGroup,
  FuiAvatarGroupItem,
  type FuiAvatarGroupLayout,
  FuiAvatarGroupPopover,
  type FuiAvatarGroupPopoverIndicator,
  type FuiAvatarSize,
} from '@neko3cs/ngx-fluentui-angular/avatar';
import { NAMES } from './avatar-group-options';

@Component({
  selector: 'sb-avatar-group-playground',
  imports: [FuiAvatarGroup, FuiAvatarGroupItem, FuiAvatarGroupPopover],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './avatar-group-playground.html',
})
export class AvatarGroupPlayground {
  readonly layout = input<FuiAvatarGroupLayout>('spread');
  readonly size = input<FuiAvatarSize>(32);
  readonly indicator = input<FuiAvatarGroupPopoverIndicator | undefined>(undefined);

  protected readonly inlineItems = computed(() => NAMES.slice(0, 3));
  protected readonly overflowItems = computed(() =>
    this.layout() === 'pie' ? NAMES : NAMES.slice(3),
  );
}
