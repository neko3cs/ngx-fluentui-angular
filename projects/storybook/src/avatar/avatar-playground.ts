import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  FuiAvatar,
  type FuiAvatarActive,
  type FuiAvatarActiveAppearance,
  type FuiAvatarColor,
  type FuiAvatarShape,
  type FuiAvatarSize,
} from '@neko3cs/ngx-fluentui-angular/avatar';
import type { FuiPresenceStatus } from '@neko3cs/ngx-fluentui-angular/badge';
import type { AvatarPresenceOption } from './avatar-options';

@Component({
  selector: 'sb-avatar-playground',
  imports: [FuiAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './avatar-playground.html',
})
export class AvatarPlayground {
  readonly name = input('Katri Athokas');
  readonly initials = input('');
  readonly size = input<FuiAvatarSize>(32);
  readonly shape = input<FuiAvatarShape>('circular');
  readonly color = input<FuiAvatarColor>('neutral');
  readonly presence = input<AvatarPresenceOption>('none');
  readonly outOfOffice = input(false);
  readonly active = input<FuiAvatarActive>('unset');
  readonly activeAppearance = input<FuiAvatarActiveAppearance>('ring');

  protected readonly resolvedInitials = computed(() => this.initials() || undefined);
  protected readonly resolvedPresence = computed<FuiPresenceStatus | undefined>(() => {
    const presence = this.presence();
    return presence === 'none' ? undefined : presence;
  });
}
