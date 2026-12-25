import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import type { FuiBadgeSize } from './badge';

/** Presence status for {@link FuiPresenceBadge}, matching `@fluentui/react-components` v9. */
export type FuiPresenceStatus =
  | 'available'
  | 'away'
  | 'blocked'
  | 'busy'
  | 'do-not-disturb'
  | 'offline'
  | 'out-of-office'
  | 'unknown';

// Drawn on a 16x16 grid inside a solid disc or a ring.
const GLYPHS: Partial<Record<FuiPresenceStatus, string>> = {
  available: 'M4.75 8.25 7 10.5l4.25-4.75',
  away: 'M7.75 4v4.25l2.75 1.75',
  blocked: 'M3.5 12.5l9-9',
  'do-not-disturb': 'M4.75 8h6.5',
  offline: 'M5.75 5.75l4.5 4.5m0-4.5l-4.5 4.5',
  'out-of-office': 'M11 8H5m2.5-2.5L5 8l2.5 2.5',
};
const RING_STATUSES: readonly FuiPresenceStatus[] = [
  'blocked',
  'offline',
  'out-of-office',
  'unknown',
];

/**
 * Default accessible label of a presence status, e.g. `'busy out of office'`.
 * @internal
 */
export function getPresenceLabel(status: FuiPresenceStatus, outOfOffice: boolean): string {
  const text = status.replaceAll('-', ' ');
  return outOfOffice && status !== 'out-of-office' ? `${text} out of office` : text;
}

/** Fluent 2 PresenceBadge following `@fluentui/react-components` v9. */
@Component({
  selector: 'fui-presence-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './presence-badge.css',
  templateUrl: './presence-badge.html',
  host: {
    role: 'img',
    '[class]': "'fui-presence-badge fui-presence-badge--' + size()",
    '[class.fui-presence-badge--available]': "shownStatus() === 'available'",
    '[class.fui-presence-badge--away]': "shownStatus() === 'away'",
    '[class.fui-presence-badge--busy]':
      "['busy', 'do-not-disturb', 'blocked'].includes(shownStatus())",
    '[class.fui-presence-badge--out-of-office]': "shownStatus() === 'out-of-office'",
    '[attr.aria-label]': 'ariaLabel() ?? defaultLabel()',
  },
})
export class FuiPresenceBadge {
  /** Presence status. Defaults to `'available'`. */
  readonly status = input<FuiPresenceStatus>('available');

  /** Shows the out-of-office variant of the status. */
  readonly outOfOffice = input(false, { transform: booleanAttribute });

  /** Size. Defaults to `'medium'`. */
  readonly size = input<FuiBadgeSize>('medium');

  /** Accessible label. Defaults to the status in English, e.g. `'do not disturb'`. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  protected readonly defaultLabel = computed(() =>
    getPresenceLabel(this.status(), this.outOfOffice()),
  );
  /** Away and offline have no out-of-office variant of their own. */
  protected readonly shownStatus = computed<FuiPresenceStatus>(() => {
    const status = this.status();
    return this.outOfOffice() && (status === 'away' || status === 'offline')
      ? 'out-of-office'
      : status;
  });
  protected readonly isRing = computed(
    () => this.outOfOffice() || RING_STATUSES.includes(this.shownStatus()),
  );
  protected readonly glyph = computed(() => GLYPHS[this.shownStatus()] ?? null);
}
