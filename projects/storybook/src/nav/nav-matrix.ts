import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FuiNavDrawer, FuiNavDrawerBody, FuiNavItem } from '@neko3cs/ngx-fluentui-angular/nav';

@Component({
  selector: 'sb-nav-matrix',
  imports: [FuiNavDrawer, FuiNavDrawerBody, FuiNavItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nav-matrix.html',
})
export class NavMatrix {
  protected readonly mediumSelected = signal<string | undefined>('1');
  protected readonly smallSelected = signal<string | undefined>('1');
}
