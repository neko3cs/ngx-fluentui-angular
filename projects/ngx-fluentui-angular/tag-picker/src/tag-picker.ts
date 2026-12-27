import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FUI_TAG_PICKER_CONTEXT,
  type FuiTagPickerAppearance,
  type FuiTagPickerContext,
  type FuiTagPickerOptionEntry,
  type FuiTagPickerOptionSelectEvent,
  type FuiTagPickerSize,
} from './tag-picker-context';

const FOCUSABLE_TAG_SELECTOR =
  'button.fui-tag__surface:not(:disabled), button.fui-interaction-tag-primary:not(:disabled), button.fui-interaction-tag-secondary:not(:disabled)';

/**
 * Fluent 2 TagPicker following `@fluentui/react-tag-picker` v9, implementing the Signal Forms
 * `FormValueControl<readonly string[]>` contract (usable with `[formField]` or standalone `[(value)]`).
 *
 * Coordinates `<fui-tag-picker-control>`, `<fui-tag-picker-group>`, `input[fuiTagPickerInput]` /
 * `button[fuiTagPickerButton]`, and `<fui-tag-picker-list>`.
 */
@Component({
  selector: 'fui-tag-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tag-picker.css',
  templateUrl: './tag-picker.html',
  providers: [
    {
      provide: FUI_TAG_PICKER_CONTEXT,
      useFactory: (): FuiTagPickerContext => {
        const picker = inject(FuiTagPicker);
        return {
          listboxId: picker.listboxId,
          value: picker.value,
          open: picker.open,
          appearance: picker.appearance,
          size: picker.size,
          noPopover: picker.noPopover,
          inline: picker.inline,
          disabled: picker.disabled,
          readonly: picker.readonly,
          invalid: picker.resolvedInvalid,
          required: picker.resolvedRequired,
          resolvedId: picker.resolvedId,
          ariaLabel: picker.ariaLabel,
          ariaLabelledBy: picker.resolvedAriaLabelledBy,
          ariaDescribedBy: picker.resolvedAriaDescribedBy,
          activeOptionId: picker.activeOptionId,
          controlOrigin: picker.controlOrigin,
          registerControlOrigin: (origin) => picker.controlOrigin.set(origin),
          registerTrigger: (el) => picker.setTriggerElement(el),
          registerGroup: (el) => picker.setGroupElement(el),
          registerOption: (entry) => picker.registerOption(entry),
          setOpen: (next) => picker.setOpen(next),
          selectOption: (val) => picker.selectOption(val),
          removeOption: (val) => picker.removeOption(val),
          removeLastOption: () => picker.removeLastOption(),
          moveActiveOption: (delta) => picker.moveActiveOption(delta),
          selectActiveOption: () => picker.selectActiveOption(),
          focusTrigger: () => picker.focus(),
          focusLastTag: () => picker.focusLastTag(),
          markTouched: () => picker.touch.emit(),
        };
      },
    },
  ],
  host: {
    class: 'fui-tag-picker',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class FuiTagPicker
  extends FuiFormControlBase
  implements FormValueControl<readonly string[]>
{
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly ids = inject(FuiIdGenerator);

  private triggerElement: HTMLElement | null = null;
  private groupElement: HTMLElement | null = null;
  private readonly options = signal<readonly FuiTagPickerOptionEntry[]>([]);

  /** @internal */
  readonly listboxId = this.ids.next('fui-tag-picker-listbox');
  /** @internal */
  readonly controlOrigin = signal<ElementRef<HTMLElement> | null>(null);
  /** @internal */
  readonly activeOptionId = signal<string | null>(null);

  /** Selected tag values (two-way bindable; synced by `[formField]`). */
  readonly value = model<readonly string[]>([]);

  /** Whether the option listbox popover is open (two-way bindable). */
  readonly open = model(false);

  /** Visual appearance of the control. Defaults to `'outline'`. */
  readonly appearance = input<FuiTagPickerAppearance>('outline');

  /** Size of the control and inner tags. Defaults to `'medium'`. */
  readonly size = input<FuiTagPickerSize>('medium');

  /** Disables the dropdown popover (e.g. for freeform tag entry). */
  readonly noPopover = input(false, { transform: booleanAttribute });

  /** Renders the listbox inline when the Popover API is supported. */
  readonly inline = input(false, { transform: booleanAttribute });

  /** Emitted when an option is selected or a tag is removed. */
  readonly optionSelect = output<FuiTagPickerOptionSelectEvent>();

  private readonly enabledOptions = computed(() => this.options().filter((opt) => !opt.disabled()));

  /** Focuses the inner `input[fuiTagPickerInput]` or `button[fuiTagPickerButton]`. */
  override focus(options?: FocusOptions): void {
    this.triggerElement?.focus(options);
  }

  /** @internal */
  setTriggerElement(el: HTMLElement | null): void {
    this.triggerElement = el;
  }

  /** @internal */
  setGroupElement(el: HTMLElement | null): void {
    this.groupElement = el;
  }

  /** @internal */
  registerOption(entry: FuiTagPickerOptionEntry): () => void {
    this.options.update((list) => [...list, entry]);
    return () => {
      this.options.update((list) => list.filter((item) => item !== entry));
      if (this.activeOptionId() === entry.id) {
        this.activeOptionId.set(null);
      }
    };
  }

  /** @internal */
  setOpen(next: boolean): void {
    if (this.disabled() || this.readonly() || this.noPopover()) {
      this.open.set(false);
      this.activeOptionId.set(null);
      return;
    }
    this.open.set(next);
    if (!next) {
      this.activeOptionId.set(null);
    } else if (!this.activeOptionId()) {
      this.activeOptionId.set(this.enabledOptions()[0]?.id ?? null);
    }
  }

  /** @internal */
  selectOption(optionValue: string): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    const current = this.value();
    const next = current.includes(optionValue) ? current : [...current, optionValue];
    if (next !== current) {
      this.value.set(next);
    }
    this.optionSelect.emit({ value: optionValue, selectedOptions: next });
    this.setOpen(false);
    this.focus();
  }

  /** @internal */
  removeOption(optionValue: string): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    const current = this.value();
    if (!current.includes(optionValue)) {
      return;
    }
    const next = current.filter((item) => item !== optionValue);
    this.value.set(next);
    this.optionSelect.emit({ value: optionValue, selectedOptions: next });
  }

  /** @internal */
  removeLastOption(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    const current = this.value();
    const last = current.at(-1);
    if (last !== undefined) {
      this.removeOption(last);
    }
  }

  /** @internal */
  moveActiveOption(delta: 1 | -1): void {
    const enabled = this.enabledOptions();
    if (enabled.length === 0) {
      this.activeOptionId.set(null);
      return;
    }
    const currentIndex = enabled.findIndex((opt) => opt.id === this.activeOptionId());
    let nextIndex: number;
    if (currentIndex === -1) {
      nextIndex = delta === 1 ? 0 : enabled.length - 1;
    } else {
      nextIndex = (currentIndex + delta + enabled.length) % enabled.length;
    }
    const next = enabled[nextIndex];
    this.activeOptionId.set(next.id);
    next.element.scrollIntoView?.({ block: 'nearest' });
  }

  /** @internal */
  selectActiveOption(): boolean {
    const activeId = this.activeOptionId();
    const active = this.enabledOptions().find((opt) => opt.id === activeId);
    if (!active) {
      return false;
    }
    this.selectOption(active.value());
    return true;
  }

  /** @internal */
  focusLastTag(): boolean {
    if (!this.groupElement) {
      return false;
    }
    const focusables = Array.from(
      this.groupElement.querySelectorAll<HTMLElement>(FOCUSABLE_TAG_SELECTOR),
    );
    const last = focusables.at(-1);
    if (last) {
      last.focus();
      return true;
    }
    return false;
  }

  protected onFocusOut(event: FocusEvent): void {
    const nextTarget = event.relatedTarget as Node | null;
    if (!nextTarget || !this.hostElement.contains(nextTarget)) {
      this.touch.emit();
    }
  }
}
