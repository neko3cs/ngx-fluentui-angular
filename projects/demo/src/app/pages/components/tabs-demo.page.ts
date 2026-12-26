import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FuiTab, FuiTabIcon, FuiTabList } from '@neko3cs/ngx-fluentui-angular/tabs';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiTab, FuiTabIcon, FuiTabList],
  selector: 'app-tabs-demo-page',
  templateUrl: './tabs-demo.page.html',
})
export class TabsDemoPage {
  protected readonly panels = ['overview', 'activity', 'settings'];
  protected readonly circular = ['subtle-circular', 'filled-circular'] as const;
  protected readonly selected = signal<string | undefined>('overview');
  protected readonly iconPath =
    'M10 3a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5h-5.5a.75.75 0 0 1 0-1.5h5.5v-5.5A.75.75 0 0 1 10 3Z';
}
