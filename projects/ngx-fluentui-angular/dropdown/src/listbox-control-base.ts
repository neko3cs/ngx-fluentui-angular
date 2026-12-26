import { InputModalityDetector } from '@angular/cdk/a11y';
import type { ConnectedPosition } from '@angular/cdk/overlay';
import {
  Directive,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { injectPopupLocation } from '@neko3cs/ngx-fluentui-angular/core';
import { FuiListboxBase, type FuiListboxValue } from './listbox-base';
import type { FuiOption } from './option';

/** Visual appearance for `FuiDropdown` / `FuiCombobox`, matching `@fluentui/react-components` v9. */
export type FuiDropdownAppearance = 'outline' | 'underline' | 'filled-darker' | 'filled-lighter';

/** Size variant for `FuiDropdown` / `FuiCombobox`. */
export type FuiDropdownSize = 'small' | 'medium' | 'large';

const POPUP_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 2 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -2 },
];

/**
 * Non-zero `minHeight` so CDK's flexible dimensions shrink long lists to the space next to the
 * trigger (CDK ignores `0`), without stretching short lists.
 */
const POPUP_MIN_HEIGHT = 1;

/** Pixels to the edges of the viewport, including the offset of 2 to the trigger. */
const POPUP_MARGIN = { top: 4, bottom: 4 };

/** Number of options skipped by PageUp / PageDown. */
const PAGE_SIZE = 10;

/**
 * Popup and trigger handling shared by `FuiDropdown` and `FuiCombobox`. The focus stays on the trigger.
 * @internal
 */
@Directive()
export abstract class FuiListboxControlBase<T extends FuiListboxValue> extends FuiListboxBase<T> {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly modalityDetector = inject(InputModalityDetector);
  private readonly modality = toSignal(this.modalityDetector.modalityChanged, {
    initialValue: this.modalityDetector.mostRecentModality,
  });
  protected readonly showActiveRing = computed(() => this.modality() === 'keyboard');

  /** Visual appearance. Defaults to `'outline'`. */
  readonly appearance = input<FuiDropdownAppearance>('outline');

  /** Size. Falls back to the enclosing `<fui-field>` size, then `'medium'`. */
  readonly size = input<FuiDropdownSize | undefined>(undefined);

  /** Text shown while no option is selected. */
  readonly placeholder = input<string>('');

  /**
   * Shows a button in place of the expand icon that clears the selection, while there is one. Unlike
   * in React v9, it also works with `multiselect`.
   */
  readonly clearable = input(false, { transform: booleanAttribute });

  /**
   * Renders the popup inside this element instead of under `<body>`, so that it directly follows the
   * trigger in the DOM. It is read when the popup opens for the first time, and has no effect in
   * browsers without the Popover API.
   */
  readonly inlinePopup = input(false, { transform: booleanAttribute });

  protected readonly popupLocation = injectPopupLocation(this.inlinePopup);

  protected readonly showClear = computed(
    () =>
      this.clearable() && this.selectedValues().length > 0 && !this.disabled() && !this.readonly(),
  );

  protected readonly isOpen = signal(false);
  protected readonly listboxId = this.ids.next('listbox');
  protected readonly positions = POPUP_POSITIONS;
  protected readonly popupMinHeight = POPUP_MIN_HEIGHT;
  protected readonly popupMargin = POPUP_MARGIN;

  protected readonly resolvedSize = computed<FuiDropdownSize>(
    () => this.size() ?? this.fieldContext?.size() ?? 'medium',
  );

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
    // Runs after render so newly added `@for` options already have their required `value` input.
    afterRenderEffect(() => {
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

  override selectOption(option: FuiOption): void {
    super.selectOption(option);
    if (!this.multiselect() && this.isSelectable(option)) {
      this.closePopup(true);
    }
  }

  // --- Interaction ---------------------------------------------------------------------------

  protected onPopupPositionChange(): void {
    this.activeOption()?.scrollIntoView();
  }

  protected onOverlayDetach(): void {
    this.closePopup(false);
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (!this.triggerElement().contains(event.target as Node)) {
      this.closePopup(false);
    }
  }

  protected clearSelection(): void {
    this.setValue(this.multiselect() ? [] : '');
  }

  /** Closes the popup, and marks the control as touched unless the focus stays inside it. */
  protected leave(event: FocusEvent): void {
    this.closePopup(false);
    if (!this.hostElement.contains(event.relatedTarget as Node | null)) {
      this.touch.emit();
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
    const options = this.navigableOptions();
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

  private moveActive(delta: number): void {
    const enabled = this.navigableOptions();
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
