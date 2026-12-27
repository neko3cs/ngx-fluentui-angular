import { isPlatformServer } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  PLATFORM_ID,
  type AfterViewChecked,
  ElementRef,
  ViewEncapsulation,
  afterEveryRender,
  computed,
  input,
  model,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';

/** Visual appearance for {@link FuiSelect}, matching `@fluentui/react-components` v9. */
export type FuiSelectAppearance = 'outline' | 'underline' | 'filled-darker' | 'filled-lighter';

/** Size variant for {@link FuiSelect}. */
export type FuiSelectSize = 'small' | 'medium' | 'large';

/**
 * Fluent 2 Select following `@fluentui/react-components` v9: a styled native `<select>` that
 * implements the Signal Forms `FormValueControl<string>` contract (usable with `[formField]` or
 * standalone `[(value)]`).
 *
 * Declare choices with native `<option>` / `<optgroup>` children (static or `@for`). Nothing is
 * selected while `value` matches no option.
 */
@Component({
  selector: 'fui-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './select.css',
  templateUrl: './select.html',
  host: {
    class: 'fui-select',
    '[class.fui-select--underline]': "appearance() === 'underline'",
    '[class.fui-select--filled-darker]': "appearance() === 'filled-darker'",
    '[class.fui-select--filled-lighter]': "appearance() === 'filled-lighter'",
    '[class.fui-select--small]': "resolvedSize() === 'small'",
    '[class.fui-select--large]': "resolvedSize() === 'large'",
    '[class.fui-select--disabled]': 'disabled()',
    '[class.fui-select--invalid]': 'resolvedInvalid()',
  },
})
export class FuiSelect
  extends FuiFormControlBase
  implements FormValueControl<string>, AfterViewChecked
{
  private readonly nativeSelect = viewChild.required<ElementRef<HTMLSelectElement>>('nativeSelect');

  /** Value of the selected option (two-way bindable; synced by `[formField]`). */
  readonly value = model<string>('');

  /** Visual appearance. Defaults to `'outline'`. */
  readonly appearance = input<FuiSelectAppearance>('outline');

  /** Size. Falls back to the enclosing `<fui-field>` size, then `'medium'`. */
  readonly size = input<FuiSelectSize | undefined>(undefined);

  protected readonly resolvedSize = computed<FuiSelectSize>(
    () => this.size() ?? this.fieldContext?.size() ?? 'medium',
  );

  private readonly server = isPlatformServer(inject(PLATFORM_ID));
  ngAfterViewChecked(): void {
    if (!this.server) return;
    // Browsers read the selected attribute before hydration runs.
    let found = false;
    for (const option of Array.from(this.nativeSelect().nativeElement.querySelectorAll('option'))) {
      const selected =
        !found && (option.getAttribute('value') ?? option.textContent.trim()) === this.value();
      if (selected) {
        option.setAttribute('selected', '');
        found = true;
      } else option.removeAttribute('selected');
    }
  }
  constructor() {
    super();
    // Options are projected and may change at any time, so sync the selection after each render.
    afterEveryRender({ write: () => this.syncSelection() });
  }

  /** Focuses the inner native `<select>`. */
  override focus(options?: FocusOptions): void {
    this.nativeSelect().nativeElement.focus(options);
  }

  protected onChange(): void {
    if (this.readonly()) {
      // Native `readonly` is not honored by `<select>`, so restore the selection.
      this.syncSelection();
      return;
    }
    this.value.set(this.nativeSelect().nativeElement.value);
  }

  private syncSelection(): void {
    const select = this.nativeSelect().nativeElement;
    if (select.value !== this.value() || select.selectedIndex === -1) {
      select.value = this.value();
    }
  }
}
