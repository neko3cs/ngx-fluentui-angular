import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import {
  FuiTab,
  FuiTabIcon,
  FuiTabList,
  type FuiTabListAppearance,
  type FuiTabListSize,
} from '@neko3cs/ngx-fluentui-angular/tabs';
import { TABS } from './tabs-options';

@Component({
  selector: 'sb-tabs-playground',
  imports: [FuiTab, FuiTabIcon, FuiTabList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tabs-playground.html',
})
export class TabsPlayground {
  readonly appearance = input<FuiTabListAppearance>('transparent');
  readonly size = input<FuiTabListSize>('medium');
  readonly vertical = input(false);
  readonly disabled = input(false);
  readonly selectTabOnFocus = input(false);

  protected readonly tabs = TABS;
  protected readonly selected = signal<string | undefined>('first');
}
