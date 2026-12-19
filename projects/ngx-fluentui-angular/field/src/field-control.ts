import {
  DestroyRef,
  Directive,
  ElementRef,
  HostAttributeToken,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { FUI_FIELD_CONTEXT } from './field-context';

const NATIVE_REQUIRED_TAGS = new Set(['input', 'select', 'textarea']);
const LABELABLE_TAGS = new Set([
  'button',
  'input',
  'meter',
  'output',
  'progress',
  'select',
  'textarea',
]);

/** Valid values for the `aria-invalid` attribute. */
export type FuiAriaInvalidValue = boolean | 'true' | 'false' | 'grammar' | 'spelling';

/**
 * Connects a native or custom form control to an enclosing `<fui-field>` by automatically
 * binding `id`, `aria-labelledby` (for non-labelable elements or `for`/`id` mismatches),
 * `aria-describedby`, `aria-invalid`, and `required` / `aria-required`.
 *
 * Prefer static attributes or property bindings (`[id]`, `[aria-labelledby]`,
 * `[aria-describedby]`, `[aria-invalid]`, `[required]`, `[aria-required]`) over `[attr.*]`
 * bindings so attributes merge cleanly with `<fui-field>`.
 */
@Directive({
  selector: '[fuiFieldControl]',
  host: {
    '[attr.id]': 'resolvedId()',
    '[attr.aria-labelledby]': 'resolvedAriaLabelledBy()',
    '[attr.aria-describedby]': 'resolvedAriaDescribedBy()',
    '[attr.aria-invalid]': 'resolvedAriaInvalid()',
    '[attr.required]': "resolvedNativeRequired() ? '' : null",
    '[attr.aria-required]': 'resolvedAriaRequired()',
  },
})
export class FuiFieldControl {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly fieldContext = inject(FUI_FIELD_CONTEXT, { optional: true });
  private readonly tagName = this.hostElement.tagName?.toLowerCase() ?? '';
  private readonly supportsNativeRequired = NATIVE_REQUIRED_TAGS.has(this.tagName);
  private readonly isLabelable = LABELABLE_TAGS.has(this.tagName);

  // Static attributes read via HostAttributeToken (never live DOM) for SSR hydration safety.
  private readonly staticId = inject(new HostAttributeToken('id'), { optional: true });
  private readonly staticAriaLabelledBy = inject(new HostAttributeToken('aria-labelledby'), {
    optional: true,
  });
  private readonly staticAriaDescribedBy = inject(new HostAttributeToken('aria-describedby'), {
    optional: true,
  });
  private readonly staticAriaInvalid = inject(new HostAttributeToken('aria-invalid'), {
    optional: true,
  });
  private readonly staticRequired = inject(new HostAttributeToken('required'), { optional: true });
  private readonly staticAriaRequired = inject(new HostAttributeToken('aria-required'), {
    optional: true,
  });

  /** Explicit `id` bound on the control element. */
  readonly idInput = input<string | null | undefined>(undefined, { alias: 'id' });

  /** Explicit `aria-labelledby` bound on the control element. */
  readonly ariaLabelledByInput = input<string | null | undefined>(undefined, {
    alias: 'aria-labelledby',
  });

  /** Explicit `aria-describedby` bound on the control element (merged with field IDs). */
  readonly ariaDescribedByInput = input<string | null | undefined>(undefined, {
    alias: 'aria-describedby',
  });

  /** Explicit `aria-invalid` bound on the control element. */
  readonly ariaInvalidInput = input<FuiAriaInvalidValue | null | undefined>(undefined, {
    alias: 'aria-invalid',
  });

  /** Explicit `required` bound on the control element. */
  readonly requiredInput = input<boolean | undefined, unknown>(undefined, {
    alias: 'required',
    transform: (value) => (value === undefined ? undefined : booleanAttribute(value)),
  });

  /** Explicit `aria-required` bound on the control element. */
  readonly ariaRequiredInput = input<boolean | 'true' | 'false' | null | undefined>(undefined, {
    alias: 'aria-required',
  });

  /** User-provided `id` (if any), registered with the nearest enclosing `<fui-field>`. */
  readonly userId = computed<string | null>(() => {
    const bound = this.idInput();
    if (bound !== undefined) {
      return bound;
    }
    return this.staticId;
  });

  protected readonly resolvedId = computed<string | null>(
    () => this.userId() ?? this.fieldContext?.generatedControlId() ?? null,
  );

  protected readonly resolvedAriaLabelledBy = computed<string | null>(() => {
    const bound = this.ariaLabelledByInput();
    const userValue = bound !== undefined ? bound : this.staticAriaLabelledBy;
    if (userValue !== undefined && userValue !== null) {
      return userValue;
    }

    if (!this.fieldContext) {
      return null;
    }

    const labelId = this.fieldContext.labelId();
    if (!labelId) {
      return null;
    }

    // Apply aria-labelledby when native `<label for>` cannot associate with this element
    // (non-labelable elements like `<div role="combobox">`, or when `for` and `id` differ).
    if (!this.isLabelable || this.resolvedId() !== this.fieldContext.labelFor()) {
      return labelId;
    }

    return null;
  });

  protected readonly resolvedAriaDescribedBy = computed<string | null>(() => {
    const userValue =
      this.ariaDescribedByInput() !== undefined
        ? this.ariaDescribedByInput()
        : this.staticAriaDescribedBy;
    const fieldValue = this.fieldContext?.ariaDescribedBy() ?? null;

    const tokens = new Set<string>();
    for (const source of [fieldValue, userValue]) {
      if (!source) {
        continue;
      }
      for (const token of source.trim().split(/\s+/)) {
        if (token) {
          tokens.add(token);
        }
      }
    }

    return tokens.size > 0 ? Array.from(tokens).join(' ') : null;
  });

  protected readonly resolvedAriaInvalid = computed<string | null>(() => {
    const bound = this.ariaInvalidInput();
    const userValue = bound !== undefined ? bound : this.staticAriaInvalid;
    if (userValue !== undefined && userValue !== null) {
      return String(userValue);
    }
    return this.fieldContext?.invalid() ? 'true' : null;
  });

  protected readonly resolvedNativeRequired = computed<boolean>(() => {
    if (!this.supportsNativeRequired) {
      return false;
    }
    const bound = this.requiredInput();
    if (bound !== undefined) {
      return bound;
    }
    if (this.staticRequired !== null) {
      return true;
    }
    return this.fieldContext?.required() ?? false;
  });

  protected readonly resolvedAriaRequired = computed<string | null>(() => {
    const bound = this.ariaRequiredInput();
    const userValue = bound !== undefined ? bound : this.staticAriaRequired;
    if (userValue !== undefined && userValue !== null) {
      return String(userValue);
    }
    if (!this.supportsNativeRequired && this.fieldContext?.required()) {
      return 'true';
    }
    return null;
  });

  constructor() {
    if (this.fieldContext) {
      const unregister = this.fieldContext.registerControlId(this.userId);
      inject(DestroyRef).onDestroy(unregister);
    }
  }
}
