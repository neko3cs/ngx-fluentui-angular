import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FluentOverlayTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import type { FuiListboxValue } from './listbox-base';
import { FuiListboxControlBase } from './listbox-control-base';
import { FUI_DROPDOWN_HOST, type FuiOption } from './option';

export type { FuiDropdownAppearance, FuiDropdownSize } from './listbox-control-base';

/**
 * Fluent 2 Dropdown following `@fluentui/react-components` v9, implementing the Signal Forms
 * `FormValueControl` contract (usable with `[formField]` or `[(value)]`). The value is a `string`,
 * or a `string[]` with `multiselect`.
 *
 * Declare choices with `<fui-option>` children (static or `@for`), optionally grouped in
 * `<fui-option-group>`. The popup is rendered with `@angular/cdk/overlay` and inherits the theme and
 * `dir` of the enclosing `<fui-fluent-provider>`; focus stays on the trigger and the active option is
 * exposed through `aria-activedescendant`. Keyboard behavior follows Fluent 2 (see ADR-003) and is
 * implemented internally rather than delegated to `@angular/aria`.
 *
 * Inside `<fui-field>`, `id`, `aria-labelledby`, `aria-describedby`, `aria-invalid`,
 * `aria-required` and `size` are applied to the trigger automatically. Explicit `id` / `aria-*`
 * attributes on `<fui-dropdown>` are forwarded to the trigger (and removed from the host).
 *
 * Prefer static attributes or property bindings (`id`, `[id]`, `[aria-label]`,
 * `[aria-describedby]`, ...) over `[attr.*]` bindings so they merge cleanly with `<fui-field>`.
 */
@Component({
  selector: 'fui-dropdown',
  imports: [CdkConnectedOverlay, FluentOverlayTheme],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./dropdown.css', './listbox.css'],
  templateUrl: './dropdown.html',
  providers: [{ provide: FUI_DROPDOWN_HOST, useExisting: FuiDropdown }],
  hostDirectives: [CdkOverlayOrigin],
  host: {
    class: 'fui-dropdown',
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
export class FuiDropdown<T extends FuiListboxValue = string>
  extends FuiListboxControlBase<T>
  implements FormValueControl<T>
{
  protected readonly origin = inject(CdkOverlayOrigin);
  /** Accessible name of the button shown with `clearable`. */
  readonly clearLabel = input<string>('Clear selection');

  private search = '';
  private lastKey = 0;
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  protected readonly showPlaceholder = computed(
    () => this.selectedValues().length === 0 && this.selectedText() === '',
  );

  protected override triggerElement(): HTMLElement {
    return this.trigger().nativeElement;
  }

  protected onTriggerClick(): void {
    if (this.isOpen()) {
      this.closePopup(false);
    } else {
      this.openPopup();
    }
  }

  protected onClear(): void {
    this.clearSelection();
    this.closePopup(false);
    // The button is about to be removed.
    this.focus();
  }

  protected onTriggerKeyUp(event: KeyboardEvent): void {
    // Prevent the browser from synthesizing a click on Space keyup (we handle it on keydown).
    if (event.key === ' ') {
      event.preventDefault();
    }
  }

  protected onTriggerKeyDown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly() || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    if (event.isComposing) return;
    if (event.key.length === 1 && event.key !== ' ') {
      const now = Date.now();
      const key = event.key.toLowerCase();
      this.search = now - this.lastKey < 500 ? this.search + key : key;
      this.lastKey = now;
      const match = this.findMatch();
      if (match) {
        event.preventDefault();
        this.openPopup();
        this.activateOption(match);
      }
      return;
    }
    if (!this.isOpen()) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        this.openPopup();
      }
      return;
    }

    if (event.key === 'Tab') {
      this.commitOnTab();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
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
    } else if (!this.navigate(event.key)) {
      // Tab and other keys keep their default behavior (Tab blurs and closes the popup).
      return;
    }
    event.preventDefault();
  }

  /**
   * Next option from the active one that starts with the typed text. Typing the same letter again
   * moves on to the next one, like in React v9.
   */
  private findMatch(): FuiOption | undefined {
    const options = this.navigableOptions();
    const current = this.activeOption() ?? this.initialActiveOption();
    const active = current ? options.indexOf(current) : 0;
    const next = this.isOpen() ? active + 1 : active;
    const find = (text: string, from: number): FuiOption | undefined =>
      [...options.slice(from), ...options.slice(0, from)].find((option) =>
        option.label().toLowerCase().startsWith(text),
      );
    const [letter] = this.search;
    const isRepeated = [...this.search].every((char) => char === letter);
    return (
      find(this.search, this.search.length === 1 ? next : active) ??
      (isRepeated ? find(letter, next) : undefined)
    );
  }
}
