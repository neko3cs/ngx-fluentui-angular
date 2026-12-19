import { APP_ID, Injectable, InjectionToken, type Signal, inject } from '@angular/core';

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
  /** Generated fallback `id` for the associated form control when no explicit `id` is set. */
  readonly generatedControlId: Signal<string>;
  /** Effective `for` target rendered on `<label>` (controls can compare against their own `id`). */
  readonly labelFor: Signal<string>;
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
  /**
   * Registers a descendant control's user-provided `id` signal with this field so `<label [for]>`
   * targets it automatically (even inside wrapper elements or custom component templates).
   * Returns a cleanup function to invoke on destroy.
   */
  registerControlId(controlId: Signal<string | null>): () => void;
}

/**
 * DI token exposing the enclosing {@link FuiField}'s reactive state to descendant controls.
 */
export const FUI_FIELD_CONTEXT = new InjectionToken<FuiFieldContext>('FUI_FIELD_CONTEXT');

/**
 * Per-application deterministic ID generator for {@link FuiField}.
 * Scoped to the root injector so SSR requests and client hydration produce matching IDs,
 * and prefixes non-default `APP_ID` values to avoid collisions across multi-app pages.
 */
@Injectable({ providedIn: 'root' })
export class FuiFieldIdGenerator {
  private readonly appId = inject(APP_ID, { optional: true });
  private nextIndex = 0;

  next(): string {
    this.nextIndex += 1;
    const prefix = this.appId && this.appId !== 'ng' ? `${this.appId}-fui-field` : 'fui-field';
    return `${prefix}-${this.nextIndex}`;
  }
}
