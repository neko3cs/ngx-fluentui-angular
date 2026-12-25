import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiTab, FuiTabIcon, FuiTabList } from '@neko3cs/ngx-fluentui-angular/tabs';
import { TABS, TABS_APPEARANCES, TABS_SIZES } from './tabs-options';

@Component({
  selector: 'sb-tabs-matrix',
  imports: [FuiTab, FuiTabIcon, FuiTabList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tabs-matrix.html',
})
export class TabsMatrix {
  protected readonly appearances = TABS_APPEARANCES;
  protected readonly horizontal = [
    ...TABS_SIZES.map((size) => ({ size, disabled: false })),
    { size: 'medium', disabled: true } as const,
  ];
  protected readonly sizes = TABS_SIZES;
  protected readonly tabs = TABS;
}
