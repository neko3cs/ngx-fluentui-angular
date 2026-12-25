import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import {
  FuiAvatar,
  type FuiAvatarColor,
  type FuiAvatarShape,
  type FuiAvatarSize,
} from '@neko3cs/ngx-fluentui-angular/avatar';
import {
  type FuiBadgeSize,
  FuiPresenceBadge,
  type FuiPresenceStatus,
  getPresenceLabel,
} from '@neko3cs/ngx-fluentui-angular/badge';

/** Size variant for {@link FuiPersona}, matching `@fluentui/react-components` v9. */
export type FuiPersonaSize = 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large' | 'huge';

/** Position of the text relative to the avatar of {@link FuiPersona}. */
export type FuiPersonaTextPosition = 'after' | 'before' | 'below';

const AVATAR_SIZES: Record<FuiPersonaSize, FuiAvatarSize> = {
  'extra-small': 20,
  small: 28,
  medium: 32,
  large: 36,
  'extra-large': 40,
  huge: 56,
};

const PRESENCE_SIZES: Record<FuiPersonaSize, FuiBadgeSize> = {
  'extra-small': 'tiny',
  small: 'extra-small',
  medium: 'small',
  large: 'medium',
  'extra-large': 'large',
  huge: 'large',
};

/** Fluent 2 Persona following `@fluentui/react-components` v9: an avatar with up to 4 text lines. */
@Component({
  selector: 'fui-persona',
  imports: [FuiAvatar, FuiPresenceBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './persona.css',
  templateUrl: './persona.html',
  host: {
    '[class]':
      "'fui-persona fui-persona--' + size() + ' fui-persona--' + textPosition() + ' fui-persona--align-' + textAlignment()",
  },
})
export class FuiPersona {
  /** Name, shown as the first line and used for the initials. */
  readonly name = input<string>('');

  /** First line of text. Defaults to `name`. */
  readonly primaryText = input<string | undefined>(undefined);
  readonly secondaryText = input<string>('');
  readonly tertiaryText = input<string>('');
  readonly quaternaryText = input<string>('');

  /** Size. Defaults to `'medium'`. */
  readonly size = input<FuiPersonaSize>('medium');

  /** Position of the text. Defaults to `'after'`. */
  readonly textPosition = input<FuiPersonaTextPosition>('after');

  /** Vertical alignment of the text next to the avatar. Defaults to `'start'`. */
  readonly textAlignment = input<'start' | 'center'>('start');

  /** Avatar image URL. */
  readonly image = input<string | null | undefined>(undefined);

  /** Avatar color. Defaults to `'colorful'`. */
  readonly avatarColor = input<FuiAvatarColor>('colorful');

  /** Avatar shape. Defaults to `'circular'`. */
  readonly avatarShape = input<FuiAvatarShape>('circular');

  /** Presence status, shown on the avatar. */
  readonly presence = input<FuiPresenceStatus | undefined>(undefined);

  /** Accessible label of the presence. Defaults to the status in English. */
  readonly presenceLabel = input<string | undefined>(undefined);

  /** Shows the out-of-office variant of the presence. */
  readonly outOfOffice = input(false, { transform: booleanAttribute });

  /** Shows only the presence badge instead of the avatar. */
  readonly presenceOnly = input(false, { transform: booleanAttribute });

  protected readonly avatarSize = computed(() => AVATAR_SIZES[this.size()]);
  protected readonly presenceSize = computed(() => PRESENCE_SIZES[this.size()]);

  /** The name is already readable as text, so the avatar only announces the presence. */
  protected readonly avatarLabel = computed(() => {
    const presence = this.presence();
    return presence ? (this.presenceLabel() ?? getPresenceLabel(presence, this.outOfOffice())) : '';
  });
}
