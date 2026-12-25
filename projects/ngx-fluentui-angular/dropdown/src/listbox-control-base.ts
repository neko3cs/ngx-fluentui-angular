import type { ConnectedPosition } from '@angular/cdk/overlay';
import {
  Directive,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';
import { type FuiDropdownHost, FuiOption } from './option';

/** Value of a listbox control: a `string`, or `string[]` with `multiselect`. */
export type FuiListboxValue = string | readonly string[];

/** Visual appearance for `FuiDropdown` / `FuiCombobox`, matching `@fluentui/react-components` v9. */
export type FuiDropdownAppearance = 'outline' | 'underline' | 'filled-darker' | 'filled-lighter';

/** Size variant for `FuiDropdown` / `FuiCombobox`. */
export type FuiDropdownSize = 'small' | 'medium' | 'large';

const POPUP_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 2 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -2 },
];

/** Number of options skipped by PageUp / PageDown. */
const PAGE_SIZE = 10;

/**
 * Selection, popup and active option handling shared by `FuiDropdown` and `FuiCombobox`.
 * Focus stays on the trigger and the active option is exposed through `aria-activedescendant`.
 * @internal
 */
@Directive()
export abstract class FuiListboxControlBase<T extends FuiListboxValue>
  extends FuiFormControlBase
  implements FuiDropdownHost
{
  private readonly ids = inject(FuiIdGenerator);
  protected readonly optionList = contentChildren(FuiOption, { descendants: true });

  /**
   * Value of the selected option (two-way bindable; synced by `[formField]`).
   * With `multiselect`, bind an array of the selected values instead.
   */
  readonly value = model<T>('' as T);

  /** Allows selecting several options. `value` becomes a `string[]`. */
  readonly multiselect = input(false, { transform: booleanAttribute });

  /** Visual appearance. Defaults to `'outline'`. */
  readonly appearance = input<FuiDropdownAppearance>('outline');

  /** Size. Falls back to the enclosing `<fui-field>` size, then `'medium'`. */
  readonly size = input<FuiDropdownSize | undefined>(undefined);

  /** Text shown while no option is selected. */
  readonly placeholder = input<string>('');

  protected readonly isOpen = signal(false);
  protected readonly activeId = signal<string | null>(null);
  readonly activeOptionId = this.activeId.asReadonly();
  protected readonly listboxId = this.ids.next('listbox');
  protected readonly positions = POPUP_POSITIONS;

  protected readonly resolvedSize = computed<FuiDropdownSize>(
    () => this.size() ?? this.fieldContext?.size() ?? 'medium',
  );

  protected readonly selectedValues = computed<readonly string[]>(() => {
    const value: FuiListboxValue | null | undefined = this.value();
    if (typeof value === 'string') {
      return value === '' ? [] : [value];
    }
    return value ?? [];
  });

  /** Label of the selected option, or the comma-separated labels with `multiselect`. */
  protected readonly selectedText = computed(() => {
    const options = this.optionList();
    if (this.multiselect()) {
      return this.selectedValues()
        .map((value) => options.find((o) => o.value() === value)?.label() ?? value)
        .join(', ');
    }
    return options.find((o) => o.value() === this.value())?.label() ?? '';
  });

  constructor() {
    super();

    // Close an open popup when the control becomes disabled / readonly.
    effect(() => {
      if (this.disabled() || this.readonly()) {
        untracked(() => this.closePopup(false));
      }
    });

    // Highlight another option when the highlighted one is removed, hidden or disabled.
    effect(() => {
      if (this.isOpen() && !this.activeOption())
        this.activeId.set(this.initialActiveOption()?.id ?? null);
    });

    // Keep the highlighted option visible while navigating with the keyboard.
    afterRenderEffect(() => {
      const id = this.activeId();
      if (this.isOpen() && id) {
        this.optionList()
          .find((o) => o.id === id)
          ?.scrollIntoView();
      }
    });
  }

  /** Element that keeps the focus while the popup is open. */
  protected abstract triggerElement(): HTMLElement;

  /** Focuses the trigger. */
  focus(options?: FocusOptions): void {
    this.triggerElement().focus(options);
  }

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
    if (this.disabled() || this.readonly() || option.disabled()) {
      return;
    }
    if (this.multiselect()) {
      const values = this.selectedValues();
      const value = option.value();
      this.activeId.set(option.id);
      this.setValue(
        values.includes(value) ? values.filter((v) => v !== value) : [...values, value],
      );
    } else {
      this.setValue(option.value());
      this.closePopup(true);
    }
  }

  activateOption(option: FuiOption): void {
    this.activeId.set(option.id);
  }

  // --- Interaction ---------------------------------------------------------------------------

  protected onOverlayDetach(): void {
    this.closePopup(false);
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (!this.triggerElement().contains(event.target as Node)) {
      this.closePopup(false);
    }
  }

  /** Selects the active option, except with `multiselect`, before Tab moves the focus on. */
  protected commitOnTab(): void {
    const active = this.activeOption();
    if (active && !this.multiselect()) this.selectOption(active);
    this.closePopup(false);
  }

  /** Moves the active option for navigation keys. Returns whether `key` was handled. */
  protected navigate(key: string): boolean {
    const options = this.enabledOptions();
    switch (key) {
      case 'ArrowDown':
        this.moveActive(1);
        return true;
      case 'ArrowUp':
        this.moveActive(-1);
        return true;
      case 'PageDown':
        this.moveActive(PAGE_SIZE);
        return true;
      case 'PageUp':
        this.moveActive(-PAGE_SIZE);
        return true;
      case 'Home':
        this.activeId.set(options[0]?.id ?? null);
        return true;
      case 'End':
        this.activeId.set(options.at(-1)?.id ?? null);
        return true;
      default:
        return false;
    }
  }

  protected setValue(value: FuiListboxValue): void {
    this.value.set(value as T);
  }

  protected openPopup(): void {
    if (this.disabled() || this.readonly() || this.isOpen()) {
      return;
    }
    this.activeId.set(this.initialActiveOption()?.id ?? null);
    this.isOpen.set(true);
  }

  protected closePopup(restoreFocus: boolean): void {
    if (!this.isOpen()) {
      return;
    }
    this.isOpen.set(false);
    this.activeId.set(null);
    if (restoreFocus) {
      this.focus();
    }
  }

  /** Option highlighted when the popup opens: the selected one, else the first. */
  protected initialActiveOption(): FuiOption | undefined {
    const enabled = this.enabledOptions();
    return enabled.find((o) => this.isSelected(o)) ?? enabled[0];
  }

  protected activeOption(): FuiOption | undefined {
    return this.enabledOptions().find((o) => o.id === this.activeId());
  }

  protected enabledOptions(): FuiOption[] {
    return this.optionList().filter((o) => !o.disabled() && this.isVisible(o));
  }

  private moveActive(delta: number): void {
    const enabled = this.enabledOptions();
    if (enabled.length === 0) {
      return;
    }
    const current = enabled.findIndex((o) => o.id === this.activeId());
    const next =
      current === -1
        ? delta > 0
          ? 0
          : enabled.length - 1
        : Math.min(enabled.length - 1, Math.max(0, current + delta));
    this.activeId.set(enabled[next].id);
  }
}
