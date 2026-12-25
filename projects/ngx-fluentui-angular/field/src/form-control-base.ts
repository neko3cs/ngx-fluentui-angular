import {
  DestroyRef,
  Directive,
  HostAttributeToken,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { FormField, type ValidationError } from '@angular/forms/signals';
import { FUI_FIELD_CONTEXT } from './field-context';

/**
 * Shared Signal Forms state and `<fui-field>` / ARIA association for library form controls that
 * render an inner focusable element.
 *
 * Explicit `id` / `aria-*` attributes on the host are forwarded to the inner element through the
 * `resolved*` signals, and removed from the host to avoid duplicate IDs.
 * @internal
 */
@Directive({
  host: {
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})
export abstract class FuiFormControlBase {
  protected readonly fieldContext = inject(FUI_FIELD_CONTEXT, { optional: true });
  private readonly hasFormField = inject(FormField, { self: true, optional: true }) !== null;

  // Static attributes are read via HostAttributeToken so they stay SSR/hydration safe.
  private readonly staticId = inject(new HostAttributeToken('id'), { optional: true });
  private readonly staticAriaLabel = inject(new HostAttributeToken('aria-label'), {
    optional: true,
  });
  private readonly staticAriaLabelledBy = inject(new HostAttributeToken('aria-labelledby'), {
    optional: true,
  });
  private readonly staticAriaDescribedBy = inject(new HostAttributeToken('aria-describedby'), {
    optional: true,
  });

  /** Whether `<label for>` can name the inner element. Override with `false` for e.g. a `<div>`. */
  protected readonly labelable: boolean = true;

  readonly name = input<string>('');

  // Signal Forms state (kept in sync by the `[formField]` directive).
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);

  /** Emitted when focus leaves the control so Signal Forms can mark the field as touched. */
  readonly touch = output<void>();

  /** Explicit `id` for the inner element (also registered with the enclosing `<fui-field>`). */
  readonly idInput = input<string | null | undefined>(undefined, { alias: 'id' });
  readonly ariaLabelInput = input<string | null | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledByInput = input<string | null | undefined>(undefined, {
    alias: 'aria-labelledby',
  });
  readonly ariaDescribedByInput = input<string | null | undefined>(undefined, {
    alias: 'aria-describedby',
  });

  protected readonly userId = computed<string | null>(
    () => this.idInput() ?? this.staticId ?? null,
  );
  protected readonly resolvedId = computed<string | null>(
    () => this.userId() ?? this.fieldContext?.generatedControlId() ?? null,
  );
  /**
   * With `[formField]`, form-derived invalidity is shown only after the control is touched;
   * standalone `invalid` is reflected as-is.
   */
  protected readonly resolvedInvalid = computed(() => {
    const own = this.hasFormField ? this.invalid() && this.touched() : this.invalid();
    return own || (this.fieldContext?.invalid() ?? false);
  });
  protected readonly resolvedRequired = computed(
    () => this.required() || (this.fieldContext?.required() ?? false),
  );
  protected readonly ariaLabel = computed<string | null>(
    () => this.ariaLabelInput() ?? this.staticAriaLabel ?? null,
  );
  protected readonly resolvedAriaLabelledBy = computed<string | null>(() => {
    const explicit = this.ariaLabelledByInput() ?? this.staticAriaLabelledBy;
    if (explicit) {
      return explicit;
    }
    const labelId = this.fieldContext?.labelId();
    if (labelId && (!this.labelable || this.resolvedId() !== this.fieldContext?.labelFor())) {
      return labelId;
    }
    return null;
  });
  protected readonly resolvedAriaDescribedBy = computed<string | null>(() => {
    const ids = [
      this.fieldContext?.ariaDescribedBy(),
      this.ariaDescribedByInput() ?? this.staticAriaDescribedBy,
    ].flatMap((source) => source?.split(/\s+/).filter(Boolean) ?? []);
    return ids.length > 0 ? [...new Set(ids)].join(' ') : null;
  });

  constructor() {
    if (this.fieldContext) {
      const unregister = this.fieldContext.registerControlId(this.userId);
      inject(DestroyRef).onDestroy(unregister);
    }
  }

  /** Focuses the inner element. */
  abstract focus(options?: FocusOptions): void;
}
