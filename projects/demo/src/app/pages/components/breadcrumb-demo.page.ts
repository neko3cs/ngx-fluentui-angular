import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  FuiBreadcrumb,
  FuiBreadcrumbButton,
  FuiBreadcrumbDivider,
  FuiBreadcrumbItem,
} from '@neko3cs/ngx-fluentui-angular/breadcrumb';
import { FuiButtonIcon } from '@neko3cs/ngx-fluentui-angular/button';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FuiBreadcrumb,
    FuiBreadcrumbButton,
    FuiBreadcrumbDivider,
    FuiBreadcrumbItem,
    FuiButtonIcon,
  ],
  selector: 'app-breadcrumb-demo-page',
  templateUrl: './breadcrumb-demo.page.html',
})
export class BreadcrumbDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly folderPath =
    'M4.5 3A2.5 2.5 0 0 0 2 5.5v9A2.5 2.5 0 0 0 4.5 17h11a2.5 2.5 0 0 0 2.5-2.5v-7A2.5 2.5 0 0 0 15.5 5H9.7L8.23 3.51A1.75 1.75 0 0 0 6.98 3H4.5Z';
}
