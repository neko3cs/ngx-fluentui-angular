import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  HostAttributeToken,
  InjectionToken,
  type Signal,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  viewChild,
} from '@angular/core';
import { FormField, type FormValueControl, type ValidationError } from '@angular/forms/signals';
import { FUI_FIELD_CONTEXT } from '@neko3cs/ngx-fluentui-angular/field';

/** Visual appearance for {@link FuiInput}, matching `@fluentui/react-components` v9. */
export type FuiInputAppearance = 'outline' | 'underline' | 'filled-darker' | 'filled-lighter';

/** Size variant for {@link FuiInput}. */
export type FuiInputSize = 'small' | 'medium' | 'large';

/** Marks an element to be projected before the text field (React v9 `contentBefore`). */
@Directive({ selector: '[fuiInputContentBefore]' })
export class FuiInputContentBefore {}

/** Marks an element to be projected after the text field (React v9 `contentAfter`). */
@Directive({ selector: '[fuiInputContentAfter]' })
export class FuiInputContentAfter {}

/**
 * Popup that a composite control such as a date picker attaches to the native `<input>`, which is
 * then exposed as a combobox.
 * @internal
 */
export interface FuiInputPopup {
  readonly expanded: Signal<boolean>;
  /** `id` of the popup while it is open. */
  readonly controls: Signal<string | null>;
  readonly hasPopup: 'dialog' | 'listbox';
}

/** @internal */
export const FUI_INPUT_POPUP = new InjectionToken<FuiInputPopup>('FUI_INPUT_POPUP');

/**
 * Fluent 2 Input following `@fluentui/react-components` v9, implementing the Signal Forms
 * `FormValueControl<string>` contract (usable with `[formField]` or standalone `[(value)]`).
 *
 * When placed inside `<fui-field>`, `id`, `aria-labelledby`, `aria-describedby`, `aria-invalid`,
 * `aria-required` and `size` are applied to the inner native `<input>` automatically.
 * Explicit `id` / `aria-*` attributes on `<fui-input>` are forwarded to the inner `<input>`
 * (and removed from the host to avoid duplicate IDs).
 *
 * Prefer static attributes or property bindings (`id`, `[id]`, `[aria-label]`,
 * `[aria-describedby]`, ...) over `[attr.*]` bindings so they merge cleanly with `<fui-field>`.
 */
@Component({
  selector: 'fui-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './input.css',
  templateUrl: './input.html',
  host: {
    class: 'fui-input',
    '[class.fui-input--underline]': "appearance() === 'underline'",
    '[class.fui-input--filled-darker]': "appearance() === 'filled-darker'",
    '[class.fui-input--filled-lighter]': "appearance() === 'filled-lighter'",
    '[class.fui-input--small]': "resolvedSize() === 'small'",
    '[class.fui-input--large]': "resolvedSize() === 'large'",
    '[class.fui-input--disabled]': 'disabled()',
    '[class.fui-input--readonly]': 'readonly()',
    '[class.fui-input--invalid]': 'resolvedInvalid()',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})
export class FuiInput implements FormValueControl<string> {
  private readonly fieldContext = inject(FUI_FIELD_CONTEXT, { optional: true });
  protected readonly popup = inject(FUI_INPUT_POPUP, { self: true, optional: true });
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

  /** Current text value (two-way bindable; synced by `[formField]`). */
  readonly value = model('');

  /** Visual appearance. Defaults to `'outline'`. */
  readonly appearance = input<FuiInputAppearance>('outline');

  /** Size. Falls back to the enclosing `<fui-field>` size, then `'medium'`. */
  readonly size = input<FuiInputSize | undefined>(undefined);

  /** Native input `type`. Defaults to `'text'`. */
  readonly type = input('text');
  readonly placeholder = input('');
  readonly name = input('');
  readonly autocomplete = input('');
  readonly inputMode = input('', { alias: 'inputmode' });

  // Signal Forms state (kept in sync by the `[formField]` directive).
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly minLength = input<number | undefined, unknown>(undefined, {
    transform: (v) => (v == null || v === '' ? undefined : numberAttribute(v)),
  });
  readonly maxLength = input<number | undefined, unknown>(undefined, {
    transform: (v) => (v == null || v === '' ? undefined : numberAttribute(v)),
  });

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
  protected readonly resolvedSize = computed<FuiInputSize>(
    () => this.size() ?? this.fieldContext?.size() ?? 'medium',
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

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected onBlur(): void {
    this.touch.emit();
  }
}
