import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import {
  FuiTree,
  FuiTreeItem,
  FuiTreeItemLayout,
  type FuiTreeItemValue,
  type FuiTreeSelectionMode,
} from '@neko3cs/ngx-fluentui-angular/tree';
import type { TreeAppearanceOption, TreeSelectionModeOption, TreeSizeOption } from './tree-options';

@Component({
  selector: 'sb-tree-playground',
  imports: [FuiTree, FuiTreeItem, FuiTreeItemLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tree-playground.html',
})
export class TreePlayground {
  readonly size = input<TreeSizeOption>('medium');
  readonly appearance = input<TreeAppearanceOption>('subtle');
  readonly selectionMode = input<TreeSelectionModeOption>('none');

  protected readonly resolvedSelectionMode = computed<FuiTreeSelectionMode | undefined>(() => {
    const mode = this.selectionMode();
    return mode === 'none' ? undefined : mode;
  });

  protected readonly openItems = signal<readonly FuiTreeItemValue[]>(['src']);
}
