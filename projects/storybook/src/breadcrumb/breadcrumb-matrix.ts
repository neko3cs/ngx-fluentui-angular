import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  FuiBreadcrumb,
  FuiBreadcrumbButton,
  FuiBreadcrumbDivider,
  FuiBreadcrumbItem,
} from '@neko3cs/ngx-fluentui-angular/breadcrumb';
import { BREADCRUMB_ITEMS, BREADCRUMB_SIZES } from './breadcrumb-options';

@Component({
  selector: 'sb-breadcrumb-matrix',
  imports: [FuiBreadcrumb, FuiBreadcrumbButton, FuiBreadcrumbDivider, FuiBreadcrumbItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './breadcrumb-matrix.html',
})
export class BreadcrumbMatrix {
  protected readonly sizes = BREADCRUMB_SIZES;
  protected readonly items = BREADCRUMB_ITEMS;
}
