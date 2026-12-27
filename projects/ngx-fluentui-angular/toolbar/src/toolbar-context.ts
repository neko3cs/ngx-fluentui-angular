import { InjectionToken, type Signal } from '@angular/core';

export type FuiToolbarSize = 'small' | 'medium' | 'large';
export type FuiToolbarCheckedValues = Readonly<Record<string, readonly string[]>>;

export interface FuiToolbarCheckedValueChangeEvent {
  readonly name: string;
  readonly checkedItems: readonly string[];
  readonly event: Event;
}

export interface FuiToolbarContext {
  readonly size: Signal<FuiToolbarSize>;
  readonly vertical: Signal<boolean>;
  readonly checkedValues: Signal<FuiToolbarCheckedValues>;
  isChecked(name: string, value: string): boolean;
  handleToggleButton(name: string, value: string, event: Event): void;
  handleRadioButton(name: string, value: string, event: Event): void;
  registerItem(element: HTMLElement): void;
  unregisterItem(element: HTMLElement): void;
  getItemTabIndex(element: HTMLElement): '0' | '-1';
}

/** @internal */
export const FUI_TOOLBAR_CONTEXT = new InjectionToken<FuiToolbarContext>('FUI_TOOLBAR_CONTEXT');
