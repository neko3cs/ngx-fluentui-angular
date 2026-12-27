import { InjectionToken, type Signal } from '@angular/core';

export type FuiAccordionNavigation = 'linear' | 'circular';
export type FuiAccordionHeaderSize = 'small' | 'medium' | 'large' | 'extra-large';
export type FuiAccordionHeaderExpandIconPosition = 'start' | 'end';

export interface FuiAccordionToggleEvent<T = unknown> {
  readonly value: T;
  readonly openItems: readonly T[];
  readonly event: Event;
}

export interface FuiAccordionContext {
  readonly openItems: Signal<readonly unknown[]>;
  readonly multiple: Signal<boolean>;
  readonly collapsible: Signal<boolean>;
  readonly navigation: Signal<FuiAccordionNavigation | undefined>;
  requestToggle(value: unknown, event: Event): void;
  handleHeaderKeyDown(event: KeyboardEvent, headerButton: HTMLElement): void;
}

export interface FuiAccordionItemContext {
  readonly value: Signal<unknown>;
  readonly disabled: Signal<boolean>;
  readonly open: Signal<boolean>;
  readonly headerId: Signal<string>;
  readonly panelId: Signal<string>;
}

/** @internal */
export const FUI_ACCORDION_CONTEXT = new InjectionToken<FuiAccordionContext>(
  'FUI_ACCORDION_CONTEXT',
);

/** @internal */
export const FUI_ACCORDION_ITEM_CONTEXT = new InjectionToken<FuiAccordionItemContext>(
  'FUI_ACCORDION_ITEM_CONTEXT',
);
