import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiSkeleton, FuiSkeletonItem } from '@neko3cs/ngx-fluentui-angular/skeleton';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiSkeleton, FuiSkeletonItem],
  selector: 'app-skeleton-demo-page',
  templateUrl: './skeleton-demo.page.html',
})
export class SkeletonDemoPage {}
