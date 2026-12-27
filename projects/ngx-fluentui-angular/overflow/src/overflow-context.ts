import { InjectionToken, type Signal, inject } from '@angular/core';

export type FuiOverflowAxis = 'horizontal' | 'vertical';
export type FuiOverflowDirection = 'start' | 'end';
export type FuiOverflowGroupState = 'visible' | 'hidden' | 'overflow';

export interface FuiOverflowItemEntry {
  readonly id: string;
  readonly element: HTMLElement;
  readonly priority: number;
  readonly pinned: boolean;
  readonly groupId?: string;
}

export interface FuiOverflowDividerEntry {
  readonly element: HTMLElement;
  readonly groupId: string;
}

export interface FuiOverflowContext {
  readonly itemVisibility: Signal<Readonly<Record<string, boolean>>>;
  readonly groupVisibility: Signal<Readonly<Record<string, FuiOverflowGroupState>>>;
  readonly overflowCount: Signal<number>;
  readonly hasOverflow: Signal<boolean>;
  isItemVisible(id: string): boolean;
  isGroupVisible(groupId: string): FuiOverflowGroupState;
  registerItem(entry: FuiOverflowItemEntry): void;
  unregisterItem(id: string): void;
  registerDivider(entry: FuiOverflowDividerEntry): void;
  unregisterDivider(element: HTMLElement): void;
  registerOverflowMenu(element: HTMLElement): void;
  unregisterOverflowMenu(element: HTMLElement): void;
  update(): void;
}

/** @internal */
export const FUI_OVERFLOW_CONTEXT = new InjectionToken<FuiOverflowContext>('FUI_OVERFLOW_CONTEXT');

/**
 * Injects the enclosing {@link FuiOverflow} context to read `itemVisibility`, `groupVisibility`,
 * `overflowCount`, and `hasOverflow` signals (Angular equivalent of `useOverflowVisibility` / `useOverflowCount`).
 */
export function injectFuiOverflow(): FuiOverflowContext {
  return inject(FUI_OVERFLOW_CONTEXT);
}
