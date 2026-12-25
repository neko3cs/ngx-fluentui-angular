import {
  Directive,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';
import { type FuiDropdownHost, FuiOption } from './option';

/** Value of a listbox control: a `string`, or `string[]` with `multiselect`. */
export type FuiListboxValue = string | readonly string[];

/**
 * Options, selection and active option shared by `FuiListbox` and the controls with a popup.
 * The focus stays on one element and the active option is exposed through `aria-activedescendant`.
 * @internal
 */
@Directive()
export abstract class FuiListboxBase<T extends FuiListboxValue>
  extends FuiFormControlBase
  implements FuiDropdownHost
{
  protected readonly ids = inject(FuiIdGenerator);
  protected readonly optionList = contentChildren(FuiOption, { descendants: true });

  /**
   * Value of the selected option (two-way bindable; synced by `[formField]`).
   * With `multiselect`, bind an array of the selected values instead.
   */
  readonly value = model<T>('' as T);

  /** Allows selecting several options. `value` becomes a `string[]`. */
  readonly multiselect = input(false, { transform: booleanAttribute });

  protected readonly activeId = signal<string | null>(null);
  readonly activeOptionId = this.activeId.asReadonly();

  protected readonly selectedValues = computed<readonly string[]>(() => {
    const value: FuiListboxValue | null | undefined = this.value();
    if (typeof value === 'string') {
      return value === '' ? [] : [value];
    }
    return value ?? [];
  });

  // --- FuiDropdownHost -----------------------------------------------------------------------

  nextOptionId(): string {
    return this.ids.next('option');
  }

  isSelected(option: FuiOption): boolean {
    return this.multiselect()
      ? this.selectedValues().includes(option.value())
      : this.value() === option.value();
  }

  isVisible(_option: FuiOption): boolean {
    return true;
  }

  selectOption(option: FuiOption): void {
    if (!this.isSelectable(option)) {
      return;
    }
    const value = option.value();
    this.activeId.set(option.id);
    if (this.multiselect()) {
      const values = this.selectedValues();
      this.setValue(
        values.includes(value) ? values.filter((v) => v !== value) : [...values, value],
      );
    } else {
      this.setValue(value);
    }
  }

  activateOption(option: FuiOption): void {
    this.activeId.set(option.id);
  }

  // --- Interaction ---------------------------------------------------------------------------

  protected isSelectable(option: FuiOption): boolean {
    return !this.disabled() && !this.readonly() && !option.disabled();
  }

  protected setValue(value: FuiListboxValue): void {
    this.value.set(value as T);
  }

  /** Option to start from: the selected one, else the first. */
  protected initialActiveOption(): FuiOption | undefined {
    const options = this.navigableOptions();
    return options.find((o) => this.isSelected(o)) ?? options[0];
  }

  protected activeOption(): FuiOption | undefined {
    return this.navigableOptions().find((o) => o.id === this.activeId());
  }

  /** Options that can become the active one. */
  protected navigableOptions(): readonly FuiOption[] {
    return this.optionList().filter((o) => !o.disabled() && this.isVisible(o));
  }
}
