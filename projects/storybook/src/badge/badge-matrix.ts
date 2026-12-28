import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiBadge } from '@neko3cs/ngx-fluentui-angular/badge';
import { BADGE_APPEARANCES, BADGE_COLORS, BADGE_SHAPES, BADGE_SIZES } from './badge-options';

@Component({
  selector: 'sb-badge-matrix',
  imports: [FuiBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './badge-matrix.html',
})
export class BadgeMatrix {
  protected readonly appearances = BADGE_APPEARANCES;
  protected readonly colors = BADGE_COLORS;
  protected readonly shapes = BADGE_SHAPES;
  protected readonly textSizes = BADGE_SIZES.slice(2);
}
