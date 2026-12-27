import { Directive, type ElementRef, InjectionToken, type Signal } from '@angular/core';

/** Visual appearance for {@link FuiTagPicker}, matching `@fluentui/react-tag-picker` v9. */
export type FuiTagPickerAppearance = 'outline' | 'underline' | 'filled-darker' | 'filled-lighter';

/** Size variant for {@link FuiTagPicker}. */
export type FuiTagPickerSize = 'medium' | 'large' | 'extra-large';

/** Payload emitted when an option is selected or a tag is dismissed in {@link FuiTagPicker}. */
export interface FuiTagPickerOptionSelectEvent {
  readonly value: string;
  readonly selectedOptions: readonly string[];
}

/** Optional secondary action slot (e.g. a Clear button) inside {@link FuiTagPickerControl}. */
@Directive({ selector: '[fuiTagPickerSecondaryAction]' })
export class FuiTagPickerSecondaryAction {}

/** Optional leading media slot (e.g. an Avatar) inside {@link FuiTagPickerOption}. */
@Directive({ selector: '[fuiTagPickerOptionMedia]' })
export class FuiTagPickerOptionMedia {}

/** Optional secondary text slot inside {@link FuiTagPickerOption}. */
@Directive({ selector: '[fuiTagPickerOptionSecondaryContent]' })
export class FuiTagPickerOptionSecondaryContent {}

/** @internal */
export interface FuiTagPickerOptionEntry {
  readonly id: string;
  readonly value: Signal<string>;
  readonly disabled: Signal<boolean>;
  readonly element: HTMLElement;
}

/** @internal */
export interface FuiTagPickerContext {
  readonly listboxId: string;
  readonly value: Signal<readonly string[]>;
  readonly open: Signal<boolean>;
  readonly appearance: Signal<FuiTagPickerAppearance>;
  readonly size: Signal<FuiTagPickerSize>;
  readonly noPopover: Signal<boolean>;
  readonly inline: Signal<boolean>;
  readonly disabled: Signal<boolean>;
  readonly readonly: Signal<boolean>;
  readonly invalid: Signal<boolean>;
  readonly required: Signal<boolean>;
  readonly resolvedId: Signal<string | null>;
  readonly ariaLabel: Signal<string | null>;
  readonly ariaLabelledBy: Signal<string | null>;
  readonly ariaDescribedBy: Signal<string | null>;
  readonly activeOptionId: Signal<string | null>;
  readonly controlOrigin: Signal<ElementRef<HTMLElement> | null>;
  registerControlOrigin(origin: ElementRef<HTMLElement> | null): void;
  registerTrigger(element: HTMLElement | null): void;
  registerGroup(element: HTMLElement | null): void;
  registerOption(entry: FuiTagPickerOptionEntry): () => void;
  setOpen(next: boolean): void;
  selectOption(value: string): void;
  removeOption(value: string): void;
  removeLastOption(): void;
  moveActiveOption(delta: 1 | -1): void;
  selectActiveOption(): boolean;
  focusTrigger(): void;
  focusLastTag(): boolean;
  markTouched(): void;
}

/** @internal */
export const FUI_TAG_PICKER_CONTEXT = new InjectionToken<FuiTagPickerContext>(
  'FUI_TAG_PICKER_CONTEXT',
);
