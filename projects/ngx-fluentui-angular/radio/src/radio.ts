import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injectable,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';

/** Layout of the radios in {@link FuiRadioGroup}, matching `@fluentui/react-components` v9. */
export type FuiRadioGroupLayout = 'vertical' | 'horizontal' | 'horizontal-stacked';

/** Label placement relative to the indicator of {@link FuiRadio}. */
export type FuiRadioLabelPosition = 'after' | 'below';

/**
 * Fluent 2 RadioGroup following `@fluentui/react-components` v9, implementing the Signal Forms
 * `FormValueControl<string>` contract (usable with `[formField]` or standalone `[(value)]`).
 *
 * Radios are native `<input type="radio">` elements sharing one `name`, so the single tab stop and
 * arrow key selection (skipping disabled radios) are provided by the browser.
 */
@Component({
  selector: 'fui-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './radio.css',
  templateUrl: './radio-group.html',
  host: { class: 'fui-radio-group' },
})
export class FuiRadioGroup extends FuiFormControlBase implements FormValueControl<string> {
  private readonly generatedName = inject(FuiIdGenerator).next('radio-group');
  private readonly radios = contentChildren<FuiRadio>(
    forwardRef(() => FuiRadio),
    { descendants: true },
  );
  protected override readonly labelable = false;

  /** Value of the selected radio (two-way bindable; synced by `[formField]`). */
  readonly value = model('');

  /** Layout. Defaults to `'vertical'`. `'horizontal-stacked'` places labels below the radios. */
  readonly layout = input<FuiRadioGroupLayout>('vertical');

  /** @internal */
  readonly radioName = computed(() => this.name() || this.generatedName);
  /** @internal */
  readonly radioRequired = this.resolvedRequired;

  /** Focuses the selected radio, or the first enabled one. */
  override focus(options?: FocusOptions): void {
    const enabled = this.radios().filter((radio) => !radio.isDisabled());
    (enabled.find((radio) => radio.isChecked()) ?? enabled[0])?.focus(options);
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) {
      this.touch.emit();
    }
  }
}

/** Keeps standalone `<fui-radio>` instances sharing the same `name` in sync when one is selected. */
@Injectable({ providedIn: 'root' })
class FuiStandaloneRadioRegistry {
  private readonly radios = new Set<FuiRadio>();

  register(radio: FuiRadio): void {
    this.radios.add(radio);
  }

  unregister(radio: FuiRadio): void {
    this.radios.delete(radio);
  }

  uncheckSiblings(selected: FuiRadio): void {
    const name = selected.name();
    if (!name) {
      return;
    }
    const input = selected.inputElement();
    const form = input.form;
    const root = input.getRootNode();
    for (const other of this.radios) {
      if (other === selected || other.name() !== name || !other.checked()) {
        continue;
      }
      const otherInput = other.inputElement();
      if (otherInput.form === form && otherInput.getRootNode() === root) {
        other.checked.set(false);
      }
    }
  }
}

/**
 * Fluent 2 Radio following `@fluentui/react-components` v9.
 * Can be placed inside `<fui-radio-group>` or used standalone with `name` and `[(checked)]`.
 */
@Component({
  selector: 'fui-radio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './radio.css',
  templateUrl: './radio.html',
  host: {
    class: 'fui-radio',
    '[class.fui-radio--checked]': 'isChecked()',
    '[class.fui-radio--disabled]': 'isDisabled()',
    '[class.fui-radio--readonly]': 'isReadonly()',
    '[class.fui-radio--label-below]': "resolvedLabelPosition() === 'below'",
  },
})
export class FuiRadio {
  protected readonly group = inject(FuiRadioGroup, { optional: true });
  private readonly registry = inject(FuiStandaloneRadioRegistry);
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>('nativeInput');

  /** Value written to the group's `value` when selected (or native input `value` when standalone). */
  readonly value = input('');

  /** Native `name` attribute when used standalone (falls back to the enclosing group's `name`). */
  readonly name = input('');

  /** Checked state when used standalone (two-way bindable via `[(checked)]`). */
  readonly checked = model(false);

  /** Label text. Can be combined with projected content. */
  readonly label = input('');

  /** Label placement. Defaults to `'below'` in the `horizontal-stacked` layout, else `'after'`. */
  readonly labelPosition = input<FuiRadioLabelPosition | undefined>(undefined);

  readonly disabled = input(false, { transform: booleanAttribute });

  /** Prevents changing the selection when used standalone. */
  readonly readonly = input(false, { transform: booleanAttribute });

  /** Marks the radio as required when used standalone. */
  readonly required = input(false, { transform: booleanAttribute });

  /** Effective checked state (from the enclosing group when present, otherwise `checked`). */
  readonly isChecked = computed(() =>
    this.group ? this.group.value() === this.value() : this.checked(),
  );
  /** Whether this radio or the whole group is disabled. */
  readonly isDisabled = computed(() => this.disabled() || (this.group?.disabled() ?? false));
  protected readonly isReadonly = computed(
    () => this.readonly() || (this.group?.readonly() ?? false),
  );
  protected readonly resolvedName = computed(() => this.name() || this.group?.radioName() || null);
  protected readonly resolvedRequired = computed(
    () => this.required() || (this.group?.radioRequired() ?? false),
  );

  protected readonly resolvedLabelPosition = computed<FuiRadioLabelPosition>(
    () =>
      this.labelPosition() ?? (this.group?.layout() === 'horizontal-stacked' ? 'below' : 'after'),
  );

  constructor() {
    if (!this.group) {
      this.registry.register(this);
      inject(DestroyRef).onDestroy(() => this.registry.unregister(this));
    }
  }

  /** @internal */
  inputElement(): HTMLInputElement {
    return this.nativeInput().nativeElement;
  }

  /** Focuses the inner native `<input>`. */
  focus(options?: FocusOptions): void {
    this.nativeInput().nativeElement.focus(options);
  }

  /** Native `readonly` is not honored by radios, so cancel the selection. */
  protected onClick(event: Event): void {
    if (this.isReadonly()) {
      event.preventDefault();
    }
  }

  protected onChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (this.isReadonly()) {
      input.checked = this.isChecked();
      return;
    }
    if (this.group) {
      this.group.value.set(this.value());
    } else {
      this.checked.set(input.checked);
      if (input.checked) {
        this.registry.uncheckSiblings(this);
      }
    }
  }
}
