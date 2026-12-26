import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InjectionToken,
  type Signal,
  ViewEncapsulation,
  afterEveryRender,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';

/**
 * Internal contract between {@link FuiOption} and its enclosing dropdown or combobox.
 * @internal
 */
export interface FuiDropdownHost {
  /** Whether several options can be selected. */
  readonly multiselect: Signal<boolean>;
  /** `id` of the option currently highlighted via the keyboard / pointer. */
  readonly activeOptionId: Signal<string | null>;
  /** Generates a unique option `id`. */
  nextOptionId(): string;
  /** Whether `option` is selected. */
  isSelected(option: FuiOption): boolean;
  /** Whether `option` matches the current filter. */
  isVisible(option: FuiOption): boolean;
  /** Selects `option` and closes the popup, or toggles it with `multiselect`. */
  selectOption(option: FuiOption): void;
  /** Highlights `option` (pointer hover). */
  activateOption(option: FuiOption): void;
}

/** Pixels between an option that was scrolled to and the edge of the list. */
const SCROLL_MARGIN = 2;

/** @internal */
export const FUI_DROPDOWN_HOST = new InjectionToken<FuiDropdownHost>('FUI_DROPDOWN_HOST');

/**
 * Fluent 2 Option following `@fluentui/react-components` v9. Must be placed inside `<fui-dropdown>`,
 * `<fui-combobox>` or `<fui-listbox>`. Shows a checkmark when selected (a checkbox with `multiselect`).
 * Use `text` to set the label displayed in the trigger; otherwise the projected text content is used.
 */
@Component({
  selector: 'fui-option',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './option.html',
  host: {
    class: 'fui-option',
    // Like React v9, multiselect popups are menus of checkable items rather than listboxes.
    '[attr.role]': "multiselect() ? 'menuitemcheckbox' : 'option'",
    '[id]': 'id',
    '[attr.aria-selected]': 'multiselect() ? null : selected()',
    '[attr.aria-checked]': 'multiselect() ? selected() : null',
    '[attr.hidden]': "visible() ? null : ''",
    '[attr.aria-disabled]': "disabled() ? 'true' : null",
    '[class.fui-option--selected]': 'selected()',
    '[class.fui-option--disabled]': 'disabled()',
    '[class.fui-option--active]': 'active()',
    '(click)': 'onClick()',
    '(mouseenter)': 'onMouseEnter()',
  },
})
export class FuiOption {
  private readonly dropdown = inject(FUI_DROPDOWN_HOST);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly textVersion = signal(0);
  private lastText = '';

  /** Unique `id`, referenced by the trigger's `aria-activedescendant`. */
  readonly id = this.dropdown.nextOptionId();

  /** Option value written to the control's `value` when selected. */
  readonly value = input.required<string>();

  /** Label shown in the trigger when selected. Defaults to the projected text content. */
  readonly text = input<string | undefined>(undefined);

  readonly disabled = input(false, { transform: booleanAttribute });

  /** Effective label: `text` when set, otherwise the projected text (tracked after each render). */
  readonly label = computed<string>(() => {
    const explicit = this.text();
    if (explicit !== undefined) {
      return explicit;
    }
    this.textVersion();
    return this.readText();
  });

  protected readonly multiselect = this.dropdown.multiselect;
  readonly selected = computed(() => this.dropdown.isSelected(this));
  /** Whether the option matches the current filter of the combobox. */
  readonly visible = computed(() => this.dropdown.isVisible(this));
  readonly active = computed(() => this.dropdown.activeOptionId() === this.id);

  constructor() {
    // Projected text may change after the first read (interpolations, i18n); re-evaluate `label`.
    afterEveryRender(() => {
      const current = this.readText();
      if (current !== this.lastText) {
        this.lastText = current;
        this.textVersion.update((v) => v + 1);
      }
    });
  }

  /** Scrolls the option into view inside the listbox. */
  scrollIntoView(): void {
    this.hostElement.scrollIntoView?.({ block: 'nearest' });
  }

  /** Scrolls `list` so that the option is visible in it, but not the page. */
  scrollIntoList(list: HTMLElement): void {
    const option = this.hostElement.getBoundingClientRect();
    const visible = list.getBoundingClientRect();
    if (option.top < visible.top) {
      list.scrollTop -= visible.top - option.top + SCROLL_MARGIN;
    } else if (option.bottom > visible.bottom) {
      list.scrollTop += option.bottom - visible.bottom + SCROLL_MARGIN;
    }
  }

  protected onClick(): void {
    if (!this.disabled()) {
      this.dropdown.selectOption(this);
    }
  }

  protected onMouseEnter(): void {
    if (!this.disabled()) {
      this.dropdown.activateOption(this);
    }
  }

  private readText(): string {
    return (this.hostElement.textContent ?? '').trim();
  }
}
