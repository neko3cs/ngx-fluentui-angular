import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiBreadcrumb,
  FuiBreadcrumbButton,
  FuiBreadcrumbDivider,
  type FuiBreadcrumbFocusMode,
  FuiBreadcrumbItem,
  type FuiBreadcrumbSize,
} from '@neko3cs/ngx-fluentui-angular/breadcrumb';
import { BREADCRUMB_ITEMS } from './breadcrumb-options';

@Component({
  selector: 'sb-breadcrumb-playground',
  imports: [FuiBreadcrumb, FuiBreadcrumbButton, FuiBreadcrumbDivider, FuiBreadcrumbItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './breadcrumb-playground.html',
})
export class BreadcrumbPlayground {
  protected readonly items = BREADCRUMB_ITEMS;
  readonly size = input<FuiBreadcrumbSize>('medium');
  readonly focusMode = input<FuiBreadcrumbFocusMode>('tab');
}
