import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import { FUI_TREE_ITEM_CONTEXT, FUI_TREE_ROOT_CONTEXT } from './tree-context';

/** @internal */
@Directive()
export abstract class FuiTreeItemLayoutBase {
  private readonly rootContext = inject(FUI_TREE_ROOT_CONTEXT, { optional: true });
  private readonly itemContext = inject(FUI_TREE_ITEM_CONTEXT, { optional: true });

  protected readonly size = computed(() => this.rootContext?.size() ?? 'medium');
  protected readonly appearance = computed(() => this.rootContext?.appearance() ?? 'subtle');
  protected readonly selectionMode = computed(() => this.rootContext?.selectionMode());
  protected readonly itemType = computed(() => this.itemContext?.itemType() ?? 'leaf');
  protected readonly isOpen = computed(() => this.itemContext?.isOpen() ?? false);
  protected readonly checked = computed(() => this.itemContext?.checked() ?? false);

  protected onExpandIconClick(event: MouseEvent): void {
    event.stopPropagation();
    this.itemContext?.toggleOpen('ExpandIconClick', event);
  }

  protected onSelectorClick(event: Event): void {
    event.stopPropagation();
    this.itemContext?.toggleChecked(event);
  }

  protected onActionsClick(event: MouseEvent): void {
    event.stopPropagation();
  }
}

@Component({
  selector: 'fui-tree-item-layout',
  templateUrl: './tree-item-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'fui-tree-item-layout',
    '[class.fui-tree-item-layout--small]': 'size() === "small"',
    '[class.fui-tree-item-layout--leaf]': 'itemType() === "leaf"',
    '[class.fui-tree-item-layout--branch]': 'itemType() === "branch"',
    '[class.fui-tree-item-layout--subtle-alpha]': 'appearance() === "subtle-alpha"',
    '[class.fui-tree-item-layout--transparent]': 'appearance() === "transparent"',
  },
})
export class FuiTreeItemLayout extends FuiTreeItemLayoutBase {}
