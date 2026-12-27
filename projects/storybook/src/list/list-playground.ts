import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import {
  FuiList,
  FuiListItem,
  type FuiListNavigationMode,
  type FuiListSelectionItemId,
  type FuiListSelectionMode,
} from '@neko3cs/ngx-fluentui-angular/list';
import {
  LIST_SAMPLE_ITEMS,
  type ListNavigationModeOption,
  type ListSelectionModeOption,
} from './list-options';

@Component({
  selector: 'sb-list-playground',
  imports: [FuiList, FuiListItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './list-playground.html',
})
export class ListPlayground {
  readonly selectionMode = input<ListSelectionModeOption>('multiselect');
  readonly navigationMode = input<ListNavigationModeOption>('none');

  protected readonly resolvedSelectionMode = computed<FuiListSelectionMode | undefined>(() => {
    const mode = this.selectionMode();
    return mode === 'none' ? undefined : mode;
  });

  protected readonly resolvedNavigationMode = computed<FuiListNavigationMode | undefined>(() => {
    const mode = this.navigationMode();
    return mode === 'none' ? undefined : mode;
  });

  protected readonly items = LIST_SAMPLE_ITEMS;
  protected readonly selectedItems = signal<readonly FuiListSelectionItemId[]>(['design']);
}
