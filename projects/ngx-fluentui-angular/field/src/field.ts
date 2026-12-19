import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  type Signal,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  FUI_FIELD_CONTEXT,
  type FuiFieldContext,
  FuiFieldIdGenerator,
  type FuiFieldOrientation,
  type FuiFieldSize,
  type FuiFieldValidationState,
} from './field-context';

/** Marks custom rich label content to project into `<fui-field>`'s `<label>` slot. */
@Directive({
  selector: '[fuiFieldLabel]',
})
export class FuiFieldLabel {}

/** Marks custom rich hint content to project into `<fui-field>`'s hint slot. */
@Directive({
  selector: '[fuiFieldHint]',
})
export class FuiFieldHint {}

/** Marks custom validation message content to project into `<fui-field>`'s message slot. */
@Directive({
  selector: '[fuiFieldValidationMessage]',
})
export class FuiFieldValidationMessage {}

/** Marks a custom validation icon to replace `<fui-field>`'s default state icon. */
@Directive({
  selector: '[fuiFieldValidationIcon]',
})
export class FuiFieldValidationIcon {}

/**
 * Fluent 2 Field container following `@fluentui/react-components` v9 specifications.
 *
 * Adds a label, required indicator, validation message/icon, and hint around a form control,
 * and exposes reactive ARIA / ID associations via {@link FUI_FIELD_CONTEXT}.
 *
 * When used with Angular Signal Forms (`[formField]`), treat the Signal Forms field state as the
 * source of truth and pass `[required]="myForm.email().required()"` and
 * `[validationMessage]="..."` into `<fui-field>` so the visual indicator and ARIA state stay
 * synchronized with the form schema.
 */
@Component({
  selector: 'fui-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './field.css',
  templateUrl: './field.html',
  providers: [
    {
      provide: FUI_FIELD_CONTEXT,
      useFactory: (): FuiFieldContext => inject(FuiField).context,
    },
  ],
  host: {
    class: 'fui-field',
    '[class.fui-field--small]': "size() === 'small'",
    '[class.fui-field--large]': "size() === 'large'",
    '[class.fui-field--horizontal]': "orientation() === 'horizontal'",
    '[class.fui-field--error]': "effectiveValidationState() === 'error'",
    '[class.fui-field--warning]': "effectiveValidationState() === 'warning'",
    '[class.fui-field--success]': "effectiveValidationState() === 'success'",
  },
})
export class FuiField {
  private readonly baseId = inject(FuiFieldIdGenerator).next();

  // Direct children only so nested `<fui-field>` slots are never captured by an outer field.
  private readonly labelSlot = contentChild(FuiFieldLabel, { descendants: false });
  private readonly hintSlot = contentChild(FuiFieldHint, { descendants: false });
  private readonly validationMessageSlot = contentChild(FuiFieldValidationMessage, {
    descendants: false,
  });
  private readonly validationIconSlot = contentChild(FuiFieldValidationIcon, {
    descendants: false,
  });

  private readonly registeredControlIds = signal<readonly Signal<string | null>[]>([]);

  /** Plain text label displayed for the form control. */
  readonly label = input<string | undefined>(undefined);

  /** Displays a required indicator (`*`) and propagates required state via `FUI_FIELD_CONTEXT`. */
  readonly required = input(false, { transform: booleanAttribute });

  /** Additional helper text displayed below the control and validation message. */
  readonly hint = input<string | undefined>(undefined);

  /** Size variant affecting label typography and spacing. Defaults to `'medium'`. */
  readonly size = input<FuiFieldSize>('medium');

  /** Layout orientation of label relative to control. Defaults to `'vertical'`. */
  readonly orientation = input<FuiFieldOrientation>('vertical');

  /**
   * Validation state (`'error' | 'warning' | 'success' | 'none'`).
   * Defaults to `'error'` when a validation message is present, otherwise `'none'`.
   */
  readonly validationState = input<FuiFieldValidationState | undefined>(undefined);

  /** Validation feedback message displayed beneath the control. */
  readonly validationMessage = input<string | undefined>(undefined);

  /** Optional explicit control `id` override (otherwise derived from child control or generated). */
  readonly controlId = input<string | undefined>(undefined);

  protected readonly hasLabel = computed(() => Boolean(this.label()) || Boolean(this.labelSlot()));

  protected readonly hasHint = computed(() => Boolean(this.hint()) || Boolean(this.hintSlot()));

  protected readonly hasValidationMessage = computed(
    () => Boolean(this.validationMessage()) || Boolean(this.validationMessageSlot()),
  );

  protected readonly hasCustomValidationIcon = computed(() => Boolean(this.validationIconSlot()));

  protected readonly effectiveValidationState = computed<FuiFieldValidationState>(() => {
    const explicit = this.validationState();
    if (explicit !== undefined) {
      return explicit;
    }
    return this.hasValidationMessage() ? 'error' : 'none';
  });

  protected readonly generatedControlId = computed(
    () => this.controlId() ?? `${this.baseId}-control`,
  );

  protected readonly resolvedControlId = computed(() => {
    const explicit = this.controlId();
    if (explicit !== undefined) {
      return explicit;
    }
    for (const idSignal of this.registeredControlIds()) {
      const value = idSignal();
      if (value !== null) {
        return value;
      }
    }
    return `${this.baseId}-control`;
  });

  protected readonly labelElementId = computed(() =>
    this.hasLabel() ? `${this.baseId}-label` : null,
  );

  protected readonly validationMessageId = computed(() =>
    this.hasValidationMessage() ? `${this.baseId}-validation-message` : null,
  );

  protected readonly hintId = computed(() => (this.hasHint() ? `${this.baseId}-hint` : null));

  protected readonly validationMessageRole = computed(() => {
    const state = this.effectiveValidationState();
    return state === 'error' || state === 'warning' ? 'alert' : null;
  });

  protected readonly ariaDescribedBy = computed<string | null>(() => {
    const ids: string[] = [];
    const validationId = this.validationMessageId();
    const hintId = this.hintId();

    if (validationId) {
      ids.push(validationId);
    }
    if (hintId) {
      ids.push(hintId);
    }
    return ids.length > 0 ? ids.join(' ') : null;
  });

  protected readonly isInvalid = computed(() => this.effectiveValidationState() === 'error');

  /** Reactive context provided to descendant form controls via {@link FUI_FIELD_CONTEXT}. */
  readonly context: FuiFieldContext = {
    generatedControlId: this.generatedControlId,
    labelFor: this.resolvedControlId,
    labelId: this.labelElementId,
    ariaDescribedBy: this.ariaDescribedBy,
    validationState: this.effectiveValidationState,
    invalid: this.isInvalid,
    required: this.required,
    size: this.size,
    orientation: this.orientation,
    registerControlId: (controlId: Signal<string | null>): (() => void) => {
      this.registeredControlIds.update((list) => [...list, controlId]);
      return () => {
        this.registeredControlIds.update((list) => list.filter((item) => item !== controlId));
      };
    },
  };
}
