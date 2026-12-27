import { InjectionToken, type Signal } from '@angular/core';

export type FuiListNavigationMode = 'items' | 'composite';
export type FuiListSelectionMode = 'single' | 'multiselect';
export type FuiListSelectionItemId = string | number;

export interface FuiListSelectionChangeData {
  readonly event: Event;
  readonly selectedItems: readonly FuiListSelectionItemId[];
}

export interface FuiListItemActionData {
  readonly event: Event;
  readonly value: FuiListSelectionItemId;
  readonly preventDefault: () => void;
}

export interface FuiListContext {
  readonly navigationMode: Signal<FuiListNavigationMode | undefined>;
  readonly selectionMode: Signal<FuiListSelectionMode | undefined>;
  readonly listItemRole: Signal<string>;
  readonly activeValue: Signal<FuiListSelectionItemId | null>;
  isSelected(value: FuiListSelectionItemId): boolean;
  toggleItem(value: FuiListSelectionItemId, event: Event): void;
  setActiveValue(value: FuiListSelectionItemId): void;
  isFirstItem(value: FuiListSelectionItemId): boolean;
  handleItemKeydown(
    value: FuiListSelectionItemId,
    itemElement: HTMLElement,
    event: KeyboardEvent,
  ): void;
}

export const FUI_LIST_CONTEXT = new InjectionToken<FuiListContext>('FUI_LIST_CONTEXT');

export function calculateFuiListRole(
  navigationMode: FuiListNavigationMode | undefined,
  selectable: boolean,
): 'grid' | 'listbox' | 'list' {
  if (navigationMode === 'composite') {
    return 'grid';
  }
  if (selectable) {
    return 'listbox';
  }
  return 'list';
}

export function calculateFuiListItemRole(listRole: string): 'row' | 'option' | 'listitem' {
  switch (listRole) {
    case 'grid':
      return 'row';
    case 'listbox':
      return 'option';
    default:
      return 'listitem';
  }
}
