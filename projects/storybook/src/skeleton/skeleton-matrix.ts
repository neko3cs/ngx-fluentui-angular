import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiSkeleton, FuiSkeletonItem } from '@neko3cs/ngx-fluentui-angular/skeleton';
import {
  SKELETON_ANIMATIONS,
  SKELETON_APPEARANCES,
  SKELETON_SHAPES,
  SKELETON_SIZES,
} from './skeleton-options';

@Component({
  selector: 'sb-skeleton-matrix',
  imports: [FuiSkeleton, FuiSkeletonItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './skeleton-matrix.html',
})
export class SkeletonMatrix {
  protected readonly animations = SKELETON_ANIMATIONS;
  protected readonly appearances = SKELETON_APPEARANCES;
  protected readonly shapes = SKELETON_SHAPES;
  protected readonly sizes = SKELETON_SIZES;
}
