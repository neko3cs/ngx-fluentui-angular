import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostAttributeToken,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { FormField, type FormCheckboxControl, type ValidationError } from '@angular/forms/signals';
import { FUI_FIELD_CONTEXT } from '@neko3cs/ngx-fluentui-angular/field';

/** Size variant for {@link FuiCheckbox}, matching `@fluentui/react-components` v9. */
export type FuiCheckboxSize = 'medium' | 'large';

/** Indicator shape for {@link FuiCheckbox}. */
export type FuiCheckboxShape = 'square' | 'circular';

/** Label placement relative to the checkbox indicator. */
export type FuiCheckboxLabelPosition = 'after' | 'before';

/**
 * Fluent 2 Checkbox following `@fluentui/react-components` v9, implementing the Signal Forms
 * `FormCheckboxControl` contract (usable with `[formField]` or standalone `[(checked)]`).
 *
 * When placed inside `<fui-field>`, `id`, `aria-labelledby`, `aria-describedby`, `aria-invalid`,
 * `required` and `size` are applied automatically. Explicit `id` / `aria-*` attributes on
 * `<fui-checkbox>` are forwarded to the inner `<input type="checkbox">` (and removed from the host
 * to avoid duplicate IDs).
 *
 * The label can be supplied with the `label` input and/or projected content.
 *
 * Prefer static attributes or property bindings (`id`, `[id]`, `[aria-label]`,
 * `[aria-describedby]`, ...) over `[attr.*]` bindings so they merge cleanly with `<fui-field>`.
 */
@Component({
  selector: 'fui-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './checkbox.css',
  templateUrl: './checkbox.html',
  host: {
    class: 'fui-checkbox',
    '[class.fui-checkbox--large]': "resolvedSize() === 'large'",
    '[class.fui-checkbox--circular]': "shape() === 'circular'",
    '[class.fui-checkbox--label-before]': "labelPosition() === 'before'",
    '[class.fui-checkbox--checked]': 'checked() && !indeterminate()',
    '[class.fui-checkbox--indeterminate]': 'indeterminate()',
    '[class.fui-checkbox--disabled]': 'disabled()',
    '[class.fui-checkbox--readonly]': 'readonly()',
    '[class.fui-checkbox--invalid]': 'resolvedInvalid()',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})
export class FuiCheckbox implements FormCheckboxControl {
  private readonly fieldContext = inject(FUI_FIELD_CONTEXT, { optional: true });
  private readonly hasFormField = inject(FormField, { self: true, optional: true }) !== null;
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>('nativeInput');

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

  /** Checked state (two-way bindable; synced by `[formField]`). */
  readonly checked = model<boolean>(false);

  /** Mixed state (two-way bindable). Cleared when the user toggles the checkbox. */
  readonly indeterminate = model<boolean>(false);

  /** Size. Falls back to `'large'` when the enclosing `<fui-field>` is `'large'`, else `'medium'`. */
  readonly size = input<FuiCheckboxSize | undefined>(undefined);

  /** Indicator shape. Defaults to `'square'`. */
  readonly shape = input<FuiCheckboxShape>('square');

  /** Label placement. Defaults to `'after'`. */
  readonly labelPosition = input<FuiCheckboxLabelPosition>('after');

  /** Label text. Can be combined with projected content. */
  readonly label = input<string>('');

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

  /** Explicit `id` for the inner `<input>` (also registered with the enclosing `<fui-field>`). */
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
  protected readonly resolvedSize = computed<FuiCheckboxSize>(
    () => this.size() ?? (this.fieldContext?.size() === 'large' ? 'large' : 'medium'),
  );
  /**
   * With `[formField]`, form-derived invalidity is shown only after the control is touched
   * (matching `<fui-field>`'s typical display); standalone `invalid` is reflected as-is.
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
    if (labelId && this.resolvedId() !== this.fieldContext?.labelFor()) {
      return labelId;
    }
    return null;
  });
  protected readonly resolvedAriaDescribedBy = computed<string | null>(() => {
    const tokens = new Set<string>();
    for (const source of [
      this.fieldContext?.ariaDescribedBy(),
      this.ariaDescribedByInput() ?? this.staticAriaDescribedBy,
    ]) {
      for (const token of source?.trim().split(/\s+/) ?? []) {
        if (token) {
          tokens.add(token);
        }
      }
    }
    return tokens.size > 0 ? Array.from(tokens).join(' ') : null;
  });

  constructor() {
    if (this.fieldContext) {
      const unregister = this.fieldContext.registerControlId(this.userId);
      inject(DestroyRef).onDestroy(unregister);
    }
  }

  /** Focuses the inner native `<input>`. */
  focus(options?: FocusOptions): void {
    this.nativeInput().nativeElement.focus(options);
  }

  /** Native `readonly` is not honored by checkboxes, so cancel the toggle (click and Space). */
  protected onClick(event: Event): void {
    if (this.readonly()) {
      event.preventDefault();
    }
  }

  protected onChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (this.readonly()) {
      input.checked = this.checked();
      input.indeterminate = this.indeterminate();
      return;
    }
    this.checked.set(input.checked);
    this.indeterminate.set(false);
  }

  protected onBlur(): void {
    this.touch.emit();
  }
}
