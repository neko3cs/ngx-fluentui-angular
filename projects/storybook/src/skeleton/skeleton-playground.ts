import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiSkeleton,
  FuiSkeletonItem,
  type FuiSkeletonAnimation,
  type FuiSkeletonAppearance,
  type FuiSkeletonItemShape,
  type FuiSkeletonItemSize,
} from '@neko3cs/ngx-fluentui-angular/skeleton';

@Component({
  selector: 'sb-skeleton-playground',
  imports: [FuiSkeleton, FuiSkeletonItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './skeleton-playground.html',
})
export class SkeletonPlayground {
  readonly animation = input<FuiSkeletonAnimation>('wave');
  readonly appearance = input<FuiSkeletonAppearance>('opaque');
  readonly shape = input<FuiSkeletonItemShape>('rectangle');
  readonly size = input<FuiSkeletonItemSize>(32);
}
