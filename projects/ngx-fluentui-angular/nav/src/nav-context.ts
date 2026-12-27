import { InjectionToken, type Signal } from '@angular/core';

export type FuiNavDensity = 'medium' | 'small';

export interface FuiNavSelectEvent {
  readonly value: string;
  readonly categoryValue?: string;
  readonly event: Event;
}

export interface FuiNavCategoryToggleEvent {
  readonly categoryValue: string;
  readonly openCategories: readonly string[];
  readonly event: Event;
}

export interface FuiNavContext {
  readonly selectedValue: Signal<string | undefined>;
  readonly selectedCategoryValue: Signal<string | undefined>;
  readonly openCategories: Signal<readonly string[]>;
  readonly multiple: Signal<boolean>;
  readonly density: Signal<FuiNavDensity>;
  selectItem(value: string, categoryValue: string | undefined, event: Event): void;
  toggleCategory(categoryValue: string, event: Event): void;
}

export interface FuiNavCategoryContext {
  readonly value: Signal<string>;
  readonly open: Signal<boolean>;
  readonly subItemGroupId: Signal<string>;
}

/** @internal */
export const FUI_NAV_CONTEXT = new InjectionToken<FuiNavContext>('FUI_NAV_CONTEXT');

/** @internal */
export const FUI_NAV_CATEGORY_CONTEXT = new InjectionToken<FuiNavCategoryContext>(
  'FUI_NAV_CATEGORY_CONTEXT',
);

/** @internal */
export function updateOpenCategories(
  categoryValue: string,
  previous: readonly string[],
  multiple: boolean,
): readonly string[] {
  const isOpen = previous.includes(categoryValue);
  if (multiple) {
    return isOpen
      ? previous.filter((item) => item !== categoryValue)
      : [...previous, categoryValue];
  }
  return isOpen ? [] : [categoryValue];
}
