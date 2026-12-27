import { InjectionToken, type Signal } from '@angular/core';

export type FuiTreeItemValue = string | number;
export type FuiTreeAppearance = 'subtle' | 'subtle-alpha' | 'transparent';
export type FuiTreeSize = 'small' | 'medium';
export type FuiTreeSelectionMode = 'single' | 'multiselect';
export type FuiTreeNavigationMode = 'tree' | 'treegrid';
export type FuiTreeItemType = 'leaf' | 'branch';
export type FuiTreeCheckedValue = boolean | 'mixed';
export type FuiTreeOpenChangeType =
  | 'Click'
  | 'Enter'
  | 'ExpandIconClick'
  | 'ArrowRight'
  | 'ArrowLeft'
  | 'Asterisk';

export interface FuiTreeOpenChangeData {
  readonly value: FuiTreeItemValue;
  readonly open: boolean;
  readonly openItems: readonly FuiTreeItemValue[];
  readonly type: FuiTreeOpenChangeType;
  readonly event: Event;
}

export interface FuiTreeCheckedChangeData {
  readonly value: FuiTreeItemValue;
  readonly checked: FuiTreeCheckedValue;
  readonly checkedItems: ReadonlyMap<FuiTreeItemValue, FuiTreeCheckedValue>;
  readonly selectionMode: FuiTreeSelectionMode;
  readonly event: Event;
}

export interface FuiTreeNavigationData {
  readonly value: FuiTreeItemValue;
  readonly type: string;
  readonly event: KeyboardEvent;
}

export interface FuiTreeRootContext {
  readonly appearance: Signal<FuiTreeAppearance>;
  readonly size: Signal<FuiTreeSize>;
  readonly selectionMode: Signal<FuiTreeSelectionMode | undefined>;
  readonly navigationMode: Signal<FuiTreeNavigationMode>;
  readonly openItems: Signal<readonly FuiTreeItemValue[]>;
  readonly checkedItems: Signal<ReadonlyMap<FuiTreeItemValue, FuiTreeCheckedValue>>;
  readonly activeValue: Signal<FuiTreeItemValue | null>;
  isOpen(value: FuiTreeItemValue): boolean;
  getChecked(value: FuiTreeItemValue): FuiTreeCheckedValue;
  requestOpenChange(
    value: FuiTreeItemValue,
    open: boolean,
    type: FuiTreeOpenChangeType,
    event: Event,
  ): void;
  requestCheckedChange(value: FuiTreeItemValue, event: Event): void;
  setActiveValue(value: FuiTreeItemValue): void;
  handleItemKeydown(value: FuiTreeItemValue, itemElement: HTMLElement, event: KeyboardEvent): void;
}

export interface FuiTreeLevelContext {
  readonly level: Signal<number>;
  getSetSize?(): number;
  getPosInSet?(value: FuiTreeItemValue): number;
}

export interface FuiTreeItemContext {
  readonly value: Signal<FuiTreeItemValue>;
  readonly itemType: Signal<FuiTreeItemType>;
  readonly isOpen: Signal<boolean>;
  readonly level: Signal<number>;
  readonly checked: Signal<FuiTreeCheckedValue>;
  toggleOpen(type: FuiTreeOpenChangeType, event: Event): void;
  toggleChecked(event: Event): void;
}

export const FUI_TREE_ROOT_CONTEXT = new InjectionToken<FuiTreeRootContext>(
  'FUI_TREE_ROOT_CONTEXT',
);
export const FUI_TREE_LEVEL_CONTEXT = new InjectionToken<FuiTreeLevelContext>(
  'FUI_TREE_LEVEL_CONTEXT',
);
export const FUI_TREE_ITEM_CONTEXT = new InjectionToken<FuiTreeItemContext>(
  'FUI_TREE_ITEM_CONTEXT',
);
