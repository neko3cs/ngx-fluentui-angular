import { InputModalityDetector } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiListboxBase, type FuiListboxValue } from './listbox-base';
import { FUI_DROPDOWN_HOST, type FuiOption } from './option';

/**
 * Fluent 2 Listbox following `@fluentui/react-components` v9: a list of `<fui-option>` elements that
 * is always visible, implementing the Signal Forms `FormValueControl` contract. The value is a
 * `string`, or a `string[]` with `multiselect`.
 *
 * Arrow keys, Home and End move the active option, Enter and Space select it. Like in React v9, the
 * active option can be a disabled one, which cannot be selected. To make a long list scroll, limit the
 * height of `<fui-listbox>`.
 */
@Component({
  selector: 'fui-listbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './listbox.css',
  templateUrl: './listbox.html',
  providers: [{ provide: FUI_DROPDOWN_HOST, useExisting: FuiListbox }],
})
export class FuiListbox<T extends FuiListboxValue = string>
  extends FuiListboxBase<T>
  implements FormValueControl<T>
{
  protected override readonly labelable = false;
  private readonly modality = inject(InputModalityDetector);
  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');

  /** Starts without an active option, instead of with the selected or first one. */
  readonly disableAutoFocus = input(false, { transform: booleanAttribute });

  /** `null` once the active option was removed. */
  protected readonly activeDescendant = computed(() => this.activeOption()?.id ?? null);

  constructor() {
    super();
    afterNextRender(() => {
      if (!this.disableAutoFocus()) {
        const option = this.initialActiveOption();
        this.activeId.set(option?.id ?? null);
        this.revealOption(option);
      }
    });
  }

  /** Focuses the listbox. */
  focus(options?: FocusOptions): void {
    this.root().nativeElement.focus(options);
  }

  /** Hovering does not change the active option. */
  override activateOption(): void {}

  protected override navigableOptions(): readonly FuiOption[] {
    return this.optionList();
  }

  protected override initialActiveOption(): FuiOption | undefined {
    return this.multiselect() ? this.optionList()[0] : super.initialActiveOption();
  }

  protected onFocus(): void {
    // A click must not move the options away from the pointer.
    if (this.modality.mostRecentModality === 'keyboard') {
      this.revealOption(this.activeOption());
    }
  }

  /** Scrolls only the list, because the page should stay where it is. */
  private revealOption(option: FuiOption | undefined): void {
    option?.scrollIntoList(this.root().nativeElement);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }
    const active = this.activeOption();
    if (['Enter', ' '].includes(event.key) || (event.key === 'ArrowUp' && event.altKey)) {
      event.preventDefault();
      if (active) {
        this.selectOption(active);
      }
      return;
    }

    const options = this.optionList();
    const index = active ? options.indexOf(active) : -1;
    let next: FuiOption | undefined;
    switch (event.key) {
      case 'ArrowDown':
        next = options[index + 1];
        break;
      case 'ArrowUp':
        next = options[Math.max(0, index - 1)];
        break;
      case 'Home':
      case 'PageUp':
        next = options[0];
        break;
      case 'End':
      case 'PageDown':
        next = options.at(-1);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (next) {
      this.activeId.set(next.id);
      next.scrollIntoView();
    }
  }
}
