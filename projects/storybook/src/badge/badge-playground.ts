import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiBadge,
  type FuiBadgeAppearance,
  type FuiBadgeColor,
  type FuiBadgeShape,
  type FuiBadgeSize,
} from '@neko3cs/ngx-fluentui-angular/badge';

@Component({
  selector: 'sb-badge-playground',
  imports: [FuiBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './badge-playground.html',
})
export class BadgePlayground {
  readonly text = input('99+');
  readonly appearance = input<FuiBadgeAppearance>('filled');
  readonly color = input<FuiBadgeColor>('brand');
  readonly shape = input<FuiBadgeShape>('circular');
  readonly size = input<FuiBadgeSize>('medium');
}
