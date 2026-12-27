import { computed, isSignal, signal, type Signal, type WritableSignal } from '@angular/core';
import type {
  FuiTreeCheckedValue,
  FuiTreeItemType,
  FuiTreeItemValue,
  FuiTreeSelectionMode,
} from './tree-context';

export interface FuiHeadlessFlatTreeItemProps {
  readonly value: FuiTreeItemValue;
  readonly parentValue?: FuiTreeItemValue;
}

export interface FuiHeadlessFlatTreeItem<
  T extends FuiHeadlessFlatTreeItemProps = FuiHeadlessFlatTreeItemProps,
> {
  readonly value: FuiTreeItemValue;
  readonly parentValue: FuiTreeItemValue | undefined;
  readonly itemType: FuiTreeItemType;
  readonly level: number;
  readonly setSize: number;
  readonly posInSet: number;
  readonly data: T;
}

export interface FuiHeadlessFlatTreeOptions {
  readonly defaultOpenItems?: readonly FuiTreeItemValue[];
  readonly defaultCheckedItems?:
    | ReadonlyMap<FuiTreeItemValue, FuiTreeCheckedValue>
    | readonly FuiTreeItemValue[];
  readonly selectionMode?: FuiTreeSelectionMode;
}

export interface FuiHeadlessFlatTree<T extends FuiHeadlessFlatTreeItemProps> {
  readonly openItems: WritableSignal<readonly FuiTreeItemValue[]>;
  readonly checkedItems: WritableSignal<ReadonlyMap<FuiTreeItemValue, FuiTreeCheckedValue>>;
  readonly allItems: Signal<readonly FuiHeadlessFlatTreeItem<T>[]>;
  readonly visibleItems: Signal<readonly FuiHeadlessFlatTreeItem<T>[]>;
  toggleOpen(value: FuiTreeItemValue): void;
  setOpen(value: FuiTreeItemValue, open: boolean): void;
  toggleChecked(value: FuiTreeItemValue): void;
  getParent(value: FuiTreeItemValue): FuiHeadlessFlatTreeItem<T> | undefined;
  getChildren(value: FuiTreeItemValue): readonly FuiHeadlessFlatTreeItem<T>[];
}

function toCheckedMap(
  input:
    | ReadonlyMap<FuiTreeItemValue, FuiTreeCheckedValue>
    | readonly FuiTreeItemValue[]
    | undefined,
): ReadonlyMap<FuiTreeItemValue, FuiTreeCheckedValue> {
  if (!input) {
    return new Map();
  }
  if (input instanceof Map) {
    return new Map(input);
  }
  return new Map((input as readonly FuiTreeItemValue[]).map((v) => [v, true] as const));
}

/**
 * Signals-based Angular helper equivalent to Fluent UI React's `useHeadlessFlatTree`.
 * Computes `level`, `setSize`, `posInSet`, `itemType`, and `visibleItems` from a flat item array.
 */
export function createFuiHeadlessFlatTree<T extends FuiHeadlessFlatTreeItemProps>(
  itemsSource: Signal<readonly T[]> | readonly T[],
  options: FuiHeadlessFlatTreeOptions = {},
): FuiHeadlessFlatTree<T> {
  const itemsSignal: Signal<readonly T[]> = isSignal(itemsSource)
    ? itemsSource
    : signal(itemsSource).asReadonly();

  const openItems = signal<readonly FuiTreeItemValue[]>(options.defaultOpenItems ?? []);
  const checkedItems = signal<ReadonlyMap<FuiTreeItemValue, FuiTreeCheckedValue>>(
    toCheckedMap(options.defaultCheckedItems),
  );
  const selectionMode: FuiTreeSelectionMode = options.selectionMode ?? 'multiselect';

  const treeGraph = computed(() => {
    const raw = itemsSignal();
    const childrenMap = new Map<FuiTreeItemValue | undefined, T[]>();
    for (const item of raw) {
      const parentKey = item.parentValue;
      const list = childrenMap.get(parentKey);
      if (list) {
        list.push(item);
      } else {
        childrenMap.set(parentKey, [item]);
      }
    }

    const ordered: FuiHeadlessFlatTreeItem<T>[] = [];
    const byValue = new Map<FuiTreeItemValue, FuiHeadlessFlatTreeItem<T>>();
    const childrenByValue = new Map<FuiTreeItemValue, FuiHeadlessFlatTreeItem<T>[]>();

    const visit = (
      parentValue: FuiTreeItemValue | undefined,
      level: number,
    ): FuiHeadlessFlatTreeItem<T>[] => {
      const siblings = childrenMap.get(parentValue) ?? [];
      const setSize = siblings.length;
      const result: FuiHeadlessFlatTreeItem<T>[] = [];
      for (let i = 0; i < siblings.length; i++) {
        const data = siblings[i];
        const hasChildren = (childrenMap.get(data.value)?.length ?? 0) > 0;
        const node: FuiHeadlessFlatTreeItem<T> = {
          value: data.value,
          parentValue: data.parentValue,
          itemType: hasChildren ? 'branch' : 'leaf',
          level,
          setSize,
          posInSet: i + 1,
          data,
        };
        ordered.push(node);
        byValue.set(node.value, node);
        result.push(node);
        if (hasChildren) {
          const childNodes = visit(data.value, level + 1);
          childrenByValue.set(node.value, childNodes);
        }
      }
      return result;
    };

    visit(undefined, 1);
    return { ordered, byValue, childrenByValue };
  });

  const allItems = computed(() => treeGraph().ordered);

  const visibleItems = computed(() => {
    const { ordered, byValue } = treeGraph();
    const openSet = new Set(openItems());
    return ordered.filter((node) => {
      let currentParent = node.parentValue;
      while (currentParent !== undefined) {
        if (!openSet.has(currentParent)) {
          return false;
        }
        currentParent = byValue.get(currentParent)?.parentValue;
      }
      return true;
    });
  });

  const setOpen = (value: FuiTreeItemValue, open: boolean): void => {
    openItems.update((prev) => {
      const exists = prev.includes(value);
      if (open && !exists) {
        return [...prev, value];
      }
      if (!open && exists) {
        return prev.filter((v) => v !== value);
      }
      return prev;
    });
  };

  const toggleOpen = (value: FuiTreeItemValue): void => {
    const isOpen = openItems().includes(value);
    setOpen(value, !isOpen);
  };

  const toggleChecked = (value: FuiTreeItemValue): void => {
    const { byValue, childrenByValue } = treeGraph();
    checkedItems.update((prev) => {
      const next = new Map(prev);
      if (selectionMode === 'single') {
        const wasChecked = prev.get(value) === true;
        next.clear();
        if (!wasChecked) {
          next.set(value, true);
        }
        return next;
      }

      const nextState = prev.get(value) !== true;
      const setSubtree = (target: FuiTreeItemValue, checked: boolean) => {
        if (checked) {
          next.set(target, true);
        } else {
          next.delete(target);
        }
        const children = childrenByValue.get(target);
        if (children) {
          for (const child of children) {
            setSubtree(child.value, checked);
          }
        }
      };

      setSubtree(value, nextState);
      updateAncestorCheckedStates(value, next, byValue, childrenByValue);
      return next;
    });
  };

  return {
    openItems,
    checkedItems,
    allItems,
    visibleItems,
    toggleOpen,
    setOpen,
    toggleChecked,
    getParent: (value) => {
      const parentVal = treeGraph().byValue.get(value)?.parentValue;
      return parentVal !== undefined ? treeGraph().byValue.get(parentVal) : undefined;
    },
    getChildren: (value) => treeGraph().childrenByValue.get(value) ?? [],
  };
}

function updateAncestorCheckedStates<T extends FuiHeadlessFlatTreeItemProps>(
  startValue: FuiTreeItemValue,
  checkedMap: Map<FuiTreeItemValue, FuiTreeCheckedValue>,
  byValue: ReadonlyMap<FuiTreeItemValue, FuiHeadlessFlatTreeItem<T>>,
  childrenByValue: ReadonlyMap<FuiTreeItemValue, readonly FuiHeadlessFlatTreeItem<T>[]>,
): void {
  let parentVal = byValue.get(startValue)?.parentValue;
  while (parentVal !== undefined) {
    const siblings = childrenByValue.get(parentVal) ?? [];
    let checkedCount = 0;
    let mixedCount = 0;
    for (const s of siblings) {
      const state = checkedMap.get(s.value);
      if (state === true) {
        checkedCount++;
      } else if (state === 'mixed') {
        mixedCount++;
      }
    }
    if (checkedCount === siblings.length && siblings.length > 0) {
      checkedMap.set(parentVal, true);
    } else if (checkedCount > 0 || mixedCount > 0) {
      checkedMap.set(parentVal, 'mixed');
    } else {
      checkedMap.delete(parentVal);
    }
    parentVal = byValue.get(parentVal)?.parentValue;
  }
}
