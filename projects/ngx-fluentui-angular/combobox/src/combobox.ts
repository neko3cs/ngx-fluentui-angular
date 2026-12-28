import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  linkedSignal,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import {
  FUI_DROPDOWN_HOST,
  FuiListboxControlBase,
  type FuiListboxValue,
  FuiOption,
} from '@neko3cs/ngx-fluentui-angular/dropdown';
import { FluentOverlayTheme } from '@neko3cs/ngx-fluentui-angular/theme';

/** Decides whether the option labelled `text` is shown for the typed `query`. */
export type FuiComboboxFilter = (text: string, query: string) => boolean;

const startsWith: FuiComboboxFilter = (text, query) =>
  text.toLowerCase().startsWith(query.trim().toLowerCase());

const contains: FuiComboboxFilter = (text, query) => {
  const trimmed = query.trim().toLowerCase();
  return trimmed === '' || text.toLowerCase().includes(trimmed);
};

/**
 * Fluent 2 Combobox following `@fluentui/react-components` v9: a text input with a popup of
 * `<fui-option>` elements (from `/dropdown`), implementing the Signal Forms `FormValueControl`
 * contract. The value is a `string`, or a `string[]` with `multiselect`.
 *
 * - By default only options can be selected: typing moves the active option, and text that matches
 *   no option is discarded on blur.
 * - `freeform` also accepts typed text as the value (ignored with `multiselect`).
 * - `filter` shows only the options matching the typed text. For server-side filtering, leave it
 *   unset, listen to `queryChange` and render the matching options yourself.
 */
@Component({
  selector: 'fui-combobox',
  imports: [CdkConnectedOverlay, FluentOverlayTheme],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: [
    '../../dropdown/src/dropdown.css',
    '../../dropdown/src/listbox.css',
    './combobox.css',
  ],
  templateUrl: './combobox.html',
  providers: [{ provide: FUI_DROPDOWN_HOST, useExisting: FuiCombobox }],
  hostDirectives: [CdkOverlayOrigin],
  host: {
    class: 'fui-dropdown fui-combobox',
    '[class.fui-dropdown--underline]': "appearance() === 'underline'",
    '[class.fui-dropdown--filled-darker]': "appearance() === 'filled-darker'",
    '[class.fui-dropdown--filled-lighter]': "appearance() === 'filled-lighter'",
    '[class.fui-dropdown--small]': "resolvedSize() === 'small'",
    '[class.fui-dropdown--large]': "resolvedSize() === 'large'",
    '[class.fui-dropdown--disabled]': 'disabled()',
    '[class.fui-dropdown--readonly]': 'readonly()',
    '[class.fui-dropdown--invalid]': 'resolvedInvalid()',
    '[class.fui-dropdown--open]': 'isOpen()',
  },
})
export class FuiCombobox<T extends FuiListboxValue = string>
  extends FuiListboxControlBase<T>
  implements FormValueControl<T>
{
  protected readonly origin = inject(CdkOverlayOrigin);
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>('nativeInput');

  /** Text being typed, or `null` when the input shows the selection. */
  private readonly query = linkedSignal<string | null>(() => {
    this.value();
    return null;
  });
  /** Whether the last key navigated the options, in which case Space selects instead of typing. */
  private isNavigating = false;

  /** Accepts typed text that matches no option as the value. */
  readonly freeform = input(false, { transform: booleanAttribute });

  /**
   * Shows only the options matching the typed text: `true` matches any substring of the label,
   * ignoring case (matching React v9 `useComboboxFilter`). Pass a function for custom matching.
   */
  readonly filter = input<FuiComboboxFilter | null, FuiComboboxFilter | boolean | '' | null>(null, {
    transform: (value) =>
      typeof value === 'function' ? value : booleanAttribute(value) ? contains : null,
  });

  /** Message shown when the filter matches no option. Set it to `''` to show nothing. */
  readonly noOptionsMessage = input("We couldn't find any matches");

  /** Emits the typed text on every input, e.g. for server-side filtering. */
  readonly queryChange = output<string>();

  protected readonly text = computed(() => {
    const query = this.query();
    if (query !== null) {
      return query;
    }
    if (this.multiselect()) {
      return '';
    }
    return this.selectedText() || (this.freeform() ? String(this.value() ?? '') : '');
  });

  protected readonly isEmpty = computed(
    () => !this.optionList().some((option) => this.isVisible(option)),
  );

  /** Discards the typed text. Called by Signal Forms when the form is reset. */
  reset(): void {
    this.showSelection();
  }

  override isVisible(option: FuiOption): boolean {
    const [filter, query] = [this.filter(), this.query()];
    return !filter || !query || filter(option.label(), query);
  }

  override selectOption(option: FuiOption): void {
    super.selectOption(option);
    this.showSelection();
  }

  protected override triggerElement(): HTMLElement {
    return this.nativeInput().nativeElement;
  }

  protected override initialActiveOption(): FuiOption | undefined {
    const options = this.navigableOptions();
    const query = this.query();
    if (query?.trim()) {
      return (
        options.find((option) => startsWith(option.label(), query)) ??
        (this.filter() ? options[0] : undefined)
      );
    }
    const selected = options.find((option) => this.isSelected(option));
    // Do not highlight an option that Enter would replace the free text with.
    return selected ?? (this.freeform() && this.text() ? undefined : options[0]);
  }

  protected onInput(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.isNavigating = false;
    if (!this.multiselect()) {
      if (this.freeform()) {
        this.setValue(this.findByLabel(query)?.value() ?? query);
      } else if (query.trim() === '') {
        this.setValue('');
      }
    }
    // Write the draft after updating the model so only external changes clear it.
    this.query.set(query);
    this.queryChange.emit(query);
    if (this.isOpen()) {
      this.activeId.set(this.initialActiveOption()?.id ?? null);
    } else {
      this.openPopup();
    }
  }

  protected onClick(): void {
    if (this.isOpen()) {
      this.closePopup(false);
    } else {
      this.openPopup();
    }
  }

  /** Keeps the focus in the input while the expand icon is pressed. */
  protected onIconMouseDown(event: MouseEvent): void {
    event.preventDefault();
    if (!this.disabled()) {
      this.focus();
      this.onClick();
    }
  }

  protected onClear(): void {
    this.clearSelection();
    this.showSelection();
  }

  protected onBlur(event: FocusEvent): void {
    const query = this.query();
    if (query !== null && !this.multiselect() && !this.freeform()) {
      const match = this.findByLabel(query);
      if (match) {
        this.setValue(match.value());
      }
    }
    this.showSelection();
    this.leave(event);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly() || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    // Enter that confirms an IME composition is not a command.
    if (event.isComposing) {
      return;
    }

    if (!this.isOpen()) {
      if (['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) {
        event.preventDefault();
        this.openPopup();
      }
      return;
    }

    const isSelectingWithSpace = event.key === ' ' && this.isNavigating && !this.freeform();
    if (event.key === 'Tab') {
      this.commitOnTab();
      return;
    }
    if (event.key === 'Enter' || isSelectingWithSpace) {
      const active = this.activeOption();
      if (active) {
        this.selectOption(active);
      } else {
        this.closePopup(true);
      }
    } else if (event.key === 'Escape') {
      // Keep Escape from also closing an enclosing dialog, popover, etc.
      event.stopPropagation();
      this.closePopup(true);
    } else if (this.navigate(event.key)) {
      this.isNavigating = true;
    } else {
      return;
    }
    event.preventDefault();
  }

  private findByLabel(query: string): FuiOption | undefined {
    const label = query.trim().toLowerCase();
    return this.optionList().find((o) => !o.disabled() && o.label().toLowerCase() === label);
  }

  /** Discards the typed text. */
  private showSelection(): void {
    this.query.set(null);
    this.isNavigating = false;
    // The discarded text may never have been rendered, in which case the binding sees no change.
    this.nativeInput().nativeElement.value = this.text();
  }
}
