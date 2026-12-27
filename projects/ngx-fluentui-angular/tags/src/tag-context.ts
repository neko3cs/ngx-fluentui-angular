import { Directive, InjectionToken, type Signal } from '@angular/core';

/** Visual appearance for {@link FuiTag}, {@link FuiInteractionTag}, and {@link FuiTagGroup}. */
export type FuiTagAppearance = 'filled' | 'outline' | 'brand';

/** Size variant for tags. */
export type FuiTagSize = 'medium' | 'small' | 'extra-small';

/** Corner shape for tags. */
export type FuiTagShape = 'rounded' | 'circular';

/** ARIA role for {@link FuiTagGroup}. */
export type FuiTagGroupRole = 'toolbar' | 'listbox';

/** Marks leading media content (e.g. an Avatar) inside a tag. */
@Directive({ selector: '[fuiTagMedia]' })
export class FuiTagMedia {}

/** Marks a leading icon inside a tag. */
@Directive({ selector: '[fuiTagIcon]' })
export class FuiTagIcon {}

/** Marks secondary (second-line) text inside a tag. */
@Directive({ selector: '[fuiTagSecondaryText]' })
export class FuiTagSecondaryText {}

/** @internal */
export interface FuiTagGroupContext {
  readonly appearance: Signal<FuiTagAppearance>;
  readonly size: Signal<FuiTagSize>;
  readonly role: Signal<FuiTagGroupRole>;
  readonly disabled: Signal<boolean>;
  readonly dismissible: Signal<boolean>;
  readonly selectable: Signal<boolean>;
  readonly selectedValues: Signal<readonly string[]>;
  requestDismiss(value: string, sourceElement: HTMLElement): void;
  toggleSelection(value: string): void;
}

/** @internal */
export const FUI_TAG_GROUP_CONTEXT = new InjectionToken<FuiTagGroupContext>(
  'FUI_TAG_GROUP_CONTEXT',
);

/** @internal */
export interface FuiInteractionTagContext {
  readonly value: Signal<string>;
  readonly appearance: Signal<FuiTagAppearance>;
  readonly size: Signal<FuiTagSize>;
  readonly shape: Signal<FuiTagShape>;
  readonly disabled: Signal<boolean>;
  readonly selected: Signal<boolean>;
  readonly selectable: Signal<boolean>;
  readonly primaryId: string;
  readonly hasSecondary: Signal<boolean>;
  requestDismiss(sourceElement: HTMLElement): void;
  toggleSelection(): void;
}

/** @internal */
export const FUI_INTERACTION_TAG_CONTEXT = new InjectionToken<FuiInteractionTagContext>(
  'FUI_INTERACTION_TAG_CONTEXT',
);
