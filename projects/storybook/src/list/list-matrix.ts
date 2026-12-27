import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FuiList,
  FuiListItem,
  type FuiListSelectionItemId,
} from '@neko3cs/ngx-fluentui-angular/list';
import { LIST_SAMPLE_ITEMS } from './list-options';

@Component({
  selector: 'sb-list-matrix',
  imports: [FuiList, FuiListItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './list-matrix.html',
})
export class ListMatrix {
  protected readonly items = LIST_SAMPLE_ITEMS;
  protected readonly selectedItems = signal<readonly FuiListSelectionItemId[]>(['design']);
}
