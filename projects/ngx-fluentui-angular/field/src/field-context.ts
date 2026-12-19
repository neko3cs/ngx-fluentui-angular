import { Injectable, InjectionToken, type Signal } from '@angular/core';

/** Size variant for {@link FuiField}, matching `@fluentui/react-components` v9. */
export type FuiFieldSize = 'small' | 'medium' | 'large';

/** Label-to-control layout orientation for {@link FuiField}. */
export type FuiFieldOrientation = 'vertical' | 'horizontal';

/** Validation state for {@link FuiField}. */
export type FuiFieldValidationState = 'error' | 'warning' | 'success' | 'none';

/**
 * Signal-based context provided by {@link FuiField} to descendant form controls
 * (both `[fuiFieldControl]` and library controls such as `Input`, `Checkbox`, and `Dropdown`).
 */
export interface FuiFieldContext {
  /** Resolved `id` for the associated form control (`<label [for]>` target). */
  readonly generatedControlId: Signal<string>;
  /** `id` of the rendered `<label>` element, or `null` when no label is rendered. */
  readonly labelId: Signal<string | null>;
  /** Space-separated IDs of the validation message and/or hint for `aria-describedby`. */
  readonly ariaDescribedBy: Signal<string | null>;
  /** Effective validation state (`'error' | 'warning' | 'success' | 'none'`). */
  readonly validationState: Signal<FuiFieldValidationState>;
  /** `true` when `validationState()` is `'error'`. */
  readonly invalid: Signal<boolean>;
  /** `true` when the field is marked as required. */
  readonly required: Signal<boolean>;
  /** Field size (`'small' | 'medium' | 'large'`). */
  readonly size: Signal<FuiFieldSize>;
  /** Field orientation (`'vertical' | 'horizontal'`). */
  readonly orientation: Signal<FuiFieldOrientation>;
}

/**
 * DI token exposing the enclosing {@link FuiField}'s reactive state to descendant controls.
 */
export const FUI_FIELD_CONTEXT = new InjectionToken<FuiFieldContext>('FUI_FIELD_CONTEXT');

/**
 * Per-application deterministic ID generator for {@link FuiField}.
 * Scoped to the root injector so SSR requests and client hydration produce matching IDs.
 */
@Injectable({ providedIn: 'root' })
export class FuiFieldIdGenerator {
  private nextIndex = 0;

  next(): string {
    this.nextIndex += 1;
    return `fui-field-${this.nextIndex}`;
  }
}
