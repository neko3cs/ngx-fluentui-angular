import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiList,
  FuiListItem,
  type FuiListItemActionData,
  type FuiListSelectionItemId,
} from '@neko3cs/ngx-fluentui-angular/list';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton, FuiList, FuiListItem],
  selector: 'app-list-demo-page',
  templateUrl: './list-demo.page.html',
})
export class ListDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly selectedItems = signal<readonly FuiListSelectionItemId[]>(['design']);
  protected readonly lastAction = signal<string | null>(null);

  protected readonly items = [
    { value: 'design', label: 'Design tokens review', disabled: false },
    { value: 'a11y', label: 'Accessibility audit', disabled: false },
    { value: 'release', label: 'Release notes (locked)', disabled: true },
  ] as const;

  protected onItemAction(data: FuiListItemActionData): void {
    this.lastAction.set(String(data.value));
  }
}
