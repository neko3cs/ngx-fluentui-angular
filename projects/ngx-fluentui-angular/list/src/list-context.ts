import { InjectionToken, type Signal } from '@angular/core';

/** Keyboard navigation strategy for `FuiList` (`'items'` for flat rows, `'composite'` for grid rows with inner controls). */
export type FuiListNavigationMode = 'items' | 'composite';

/** Selection mode for `FuiList`. */
export type FuiListSelectionMode = 'single' | 'multiselect';

/** Identifier for a selectable `FuiListItem`. */
export type FuiListSelectionItemId = string | number;

/** Payload emitted by `FuiList.selectionChange` whenever selection updates. */
export interface FuiListSelectionChangeData {
  readonly event: Event;
  readonly selectedItems: readonly FuiListSelectionItemId[];
}

/**
 * Payload emitted by `FuiListItem.itemAction` on primary activation (click or Enter).
 * Calling `preventDefault()` suppresses the default selection toggle.
 */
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

/**
 * Computes the ARIA role for a list container from its navigation and selection modes:
 * `'grid'` when `navigationMode === 'composite'`, `'listbox'` when selectable, otherwise `'list'`.
 */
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

/** Maps a resolved `FuiList` container role to the corresponding ARIA role for its `FuiListItem` children. */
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
