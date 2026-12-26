import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiTab, FuiTabIcon, FuiTabList } from '@neko3cs/ngx-fluentui-angular/tabs';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiTab, FuiTabIcon, FuiTabList],
  selector: 'app-tabs-demo-page',
  templateUrl: './tabs-demo.page.html',
})
export class TabsDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly panels = [
    { value: 'overview', label: 'Overview', labelJa: '概要' },
    { value: 'activity', label: 'Activity', labelJa: 'アクティビティ' },
    { value: 'settings', label: 'Settings', labelJa: '設定' },
  ];
  protected readonly circular = ['subtle-circular', 'filled-circular'] as const;
  protected readonly selected = signal<string | undefined>('overview');
  protected readonly iconPath =
    'M10 3a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5h-5.5a.75.75 0 0 1 0-1.5h5.5v-5.5A.75.75 0 0 1 10 3Z';
}
