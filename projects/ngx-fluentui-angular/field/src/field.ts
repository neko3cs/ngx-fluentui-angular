import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
} from '@angular/core';
import {
  FUI_FIELD_CONTEXT,
  type FuiFieldContext,
  FuiFieldIdGenerator,
  type FuiFieldOrientation,
  type FuiFieldSize,
  type FuiFieldValidationState,
} from './field-context';
import { FuiFieldControl } from './field-control';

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

  private readonly labelSlot = contentChild(FuiFieldLabel);
  private readonly hintSlot = contentChild(FuiFieldHint);
  private readonly validationMessageSlot = contentChild(FuiFieldValidationMessage);
  private readonly validationIconSlot = contentChild(FuiFieldValidationIcon);
  private readonly projectedControl = contentChild(FuiFieldControl);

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

  protected readonly resolvedControlId = computed(
    () => this.controlId() ?? this.projectedControl()?.userId() ?? `${this.baseId}-control`,
  );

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
    generatedControlId: this.resolvedControlId,
    labelId: this.labelElementId,
    ariaDescribedBy: this.ariaDescribedBy,
    validationState: this.effectiveValidationState,
    invalid: this.isInvalid,
    required: this.required,
    size: this.size,
    orientation: this.orientation,
  };
}
