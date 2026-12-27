import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import {
  FUI_TREE_ITEM_CONTEXT,
  FUI_TREE_LEVEL_CONTEXT,
  FUI_TREE_ROOT_CONTEXT,
  type FuiTreeAppearance,
  type FuiTreeCheckedChangeData,
  type FuiTreeCheckedValue,
  type FuiTreeItemValue,
  type FuiTreeLevelContext,
  type FuiTreeNavigationData,
  type FuiTreeNavigationMode,
  type FuiTreeOpenChangeData,
  type FuiTreeOpenChangeType,
  type FuiTreeRootContext,
  type FuiTreeSelectionMode,
  type FuiTreeSize,
} from './tree-context';
import { FuiTreeItem } from './tree-item';
import { handleTreeItemKeydown } from './tree-navigation';

@Component({
  selector: 'fui-tree',
  templateUrl: './tree-content.html',
  styleUrl: './tree.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: FUI_TREE_ROOT_CONTEXT,
      useFactory: () => {
        const parentRoot = inject(FUI_TREE_ROOT_CONTEXT, { optional: true, skipSelf: true });
        const self = inject(forwardRef(() => FuiTree));
        return parentRoot ?? self.rootContext;
      },
    },
    {
      provide: FUI_TREE_LEVEL_CONTEXT,
      useFactory: (): FuiTreeLevelContext => {
        const parentLevel = inject(FUI_TREE_LEVEL_CONTEXT, { optional: true, skipSelf: true });
        const self = inject<FuiTree>(forwardRef(() => FuiTree));
        return {
          level: computed(() => (parentLevel ? parentLevel.level() + 1 : 1)),
          getSetSize: () => self.directItems().length,
          getPosInSet: (value) =>
            self.directItems().findIndex((item: FuiTreeItem) => item.resolvedValue() === value) + 1,
        };
      },
    },
  ],
  host: {
    class: 'fui-tree',
    '[class.fui-tree--subtree]': 'isSubtree()',
    '[attr.role]': 'hostRole()',
    '[attr.hidden]': 'isHiddenSubtree() ? "" : null',
  },
})
/**
 * Fluent 2 hierarchical Tree (`fui-tree`).
 * Acts as a root `role="tree"` (or `"treegrid"`) container at level 1, and automatically becomes
 * a `role="group"` subtree when nested inside a `FuiTreeItem` branch.
 */
export class FuiTree {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly parentRoot = inject(FUI_TREE_ROOT_CONTEXT, { optional: true, skipSelf: true });
  private readonly parentItem = inject(FUI_TREE_ITEM_CONTEXT, { optional: true, skipSelf: true });

  readonly directItems = contentChildren(FuiTreeItem);

  readonly appearance = input<FuiTreeAppearance>('subtle');
  readonly size = input<FuiTreeSize>('medium');
  readonly selectionMode = input<FuiTreeSelectionMode | undefined>(undefined);
  readonly navigationMode = input<FuiTreeNavigationMode>('tree');

  readonly openItems = model<readonly FuiTreeItemValue[]>([]);
  readonly checkedItems = model<ReadonlyMap<FuiTreeItemValue, FuiTreeCheckedValue>>(new Map());

  readonly openChange = output<FuiTreeOpenChangeData>();
  readonly checkedChange = output<FuiTreeCheckedChangeData>();
  readonly navigation = output<FuiTreeNavigationData>();

  private readonly activeValueState = signal<FuiTreeItemValue | null>(null);

  protected readonly isSubtree = computed(() => this.parentRoot !== null);

  protected readonly isHiddenSubtree = computed(() => {
    if (!this.parentItem) {
      return false;
    }
    return !this.parentItem.isOpen();
  });

  protected readonly hostRole = computed(() => {
    if (this.isSubtree()) {
      return 'group';
    }
    return this.navigationMode() === 'treegrid' ? 'treegrid' : 'tree';
  });

  readonly rootContext: FuiTreeRootContext = {
    appearance: this.appearance,
    size: this.size,
    selectionMode: this.selectionMode,
    navigationMode: this.navigationMode,
    openItems: this.openItems,
    checkedItems: this.checkedItems,
    activeValue: this.activeValueState.asReadonly(),
    isOpen: (value) => this.openItems().includes(value),
    getChecked: (value) => this.checkedItems().get(value) ?? false,
    requestOpenChange: (value, open, type, event) =>
      this.handleOpenChange(value, open, type, event),
    requestCheckedChange: (value, event) => this.handleCheckedChange(value, event),
    setActiveValue: (value) => this.activeValueState.set(value),
    handleItemKeydown: (value, itemElement, event) =>
      handleTreeItemKeydown(this.elementRef.nativeElement, value, itemElement, event, {
        isOpen: (v) => this.openItems().includes(v),
        requestOpenChange: (v, open, type, ev) => this.handleOpenChange(v, open, type, ev),
        setActiveValue: (v) => this.activeValueState.set(v),
        onNavigate: (v, type, ev) => this.navigation.emit({ value: v, type, event: ev }),
      }),
  };

  private handleOpenChange(
    value: FuiTreeItemValue,
    open: boolean,
    type: FuiTreeOpenChangeType,
    event: Event,
  ): void {
    const current = this.openItems();
    const exists = current.includes(value);
    const next = open
      ? exists
        ? current
        : [...current, value]
      : exists
        ? current.filter((v) => v !== value)
        : current;
    this.openItems.set(next);
    this.openChange.emit({ value, open, openItems: next, type, event });
  }

  private handleCheckedChange(value: FuiTreeItemValue, event: Event): void {
    const mode = this.selectionMode();
    if (!mode) {
      return;
    }
    const prev = this.checkedItems();
    const next = new Map(prev);
    let nextChecked: FuiTreeCheckedValue;
    if (mode === 'single') {
      const wasChecked = prev.get(value) === true;
      next.clear();
      nextChecked = !wasChecked;
      if (nextChecked) {
        next.set(value, true);
      }
    } else {
      nextChecked = prev.get(value) !== true;
      if (nextChecked) {
        next.set(value, true);
      } else {
        next.delete(value);
      }
    }
    this.checkedItems.set(next);
    this.checkedChange.emit({
      value,
      checked: nextChecked,
      checkedItems: next,
      selectionMode: mode,
      event,
    });
  }
}
