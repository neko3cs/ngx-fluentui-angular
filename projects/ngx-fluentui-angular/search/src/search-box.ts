import { optionalNumberAttribute } from '@neko3cs/ngx-fluentui-angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  computed,
  contentChild,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';

/** Visual appearance for {@link FuiSearchBox}, matching `@fluentui/react-components` v9. */
export type FuiSearchBoxAppearance = 'outline' | 'underline' | 'filled-darker' | 'filled-lighter';

/** Size variant for {@link FuiSearchBox}. */
export type FuiSearchBoxSize = 'small' | 'medium' | 'large';

/** Replaces the default leading search icon (React v9 `contentBefore`). */
@Directive({ selector: '[fuiSearchBoxContentBefore]' })
export class FuiSearchBoxContentBefore {}

/** Marks an element to be projected after the text field, before the dismiss button (React v9 `contentAfter`). */
@Directive({ selector: '[fuiSearchBoxContentAfter]' })
export class FuiSearchBoxContentAfter {}

/**
 * Fluent 2 SearchBox following `@fluentui/react-components` v9, implementing the Signal Forms
 * `FormValueControl<string>` contract (usable with `[formField]` or standalone `[(value)]`).
 *
 * Renders a leading search icon (replaceable via `[fuiSearchBoxContentBefore]`), an inner native
 * `<input type="search">`, an optional `[fuiSearchBoxContentAfter]` slot, and a dismiss button
 * revealed while the search box is focused (matching `@fluentui/react-components` v9). Clicking the
 * dismiss button or pressing `Escape` clears the value and keeps focus on the inner `<input>`.
 */
@Component({
  selector: 'fui-search-box',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './search-box.css',
  templateUrl: './search-box.html',
  host: {
    class: 'fui-search-box',
    '[class.fui-search-box--underline]': "appearance() === 'underline'",
    '[class.fui-search-box--filled-darker]': "appearance() === 'filled-darker'",
    '[class.fui-search-box--filled-lighter]': "appearance() === 'filled-lighter'",
    '[class.fui-search-box--small]': "resolvedSize() === 'small'",
    '[class.fui-search-box--large]': "resolvedSize() === 'large'",
    '[class.fui-search-box--focused]': 'isFocused()',
    '[class.fui-search-box--disabled]': 'disabled()',
    '[class.fui-search-box--readonly]': 'readonly()',
    '[class.fui-search-box--invalid]': 'resolvedInvalid()',
    '(focusin)': 'onFocusIn()',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class FuiSearchBox extends FuiFormControlBase implements FormValueControl<string> {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>('nativeInput');
  private readonly customBefore = contentChild(FuiSearchBoxContentBefore);
  private readonly focused = signal(false);

  /** Current search query (two-way bindable; synced by `[formField]`). */
  readonly value = model('');

  /** Visual appearance. Defaults to `'outline'`. */
  readonly appearance = input<FuiSearchBoxAppearance>('outline');

  /** Size. Falls back to the enclosing `<fui-field>` size, then `'medium'`. */
  readonly size = input<FuiSearchBoxSize | undefined>(undefined);

  readonly placeholder = input('');
  readonly autocomplete = input('');
  readonly inputMode = input('', { alias: 'inputmode' });

  /** Accessible label for the dismiss (clear) button. Defaults to `'Clear'`. */
  readonly clearLabel = input('Clear');

  readonly minLength = input<number | undefined, unknown>(undefined, {
    transform: optionalNumberAttribute,
  });
  readonly maxLength = input<number | undefined, unknown>(undefined, {
    transform: optionalNumberAttribute,
  });

  protected readonly resolvedSize = computed<FuiSearchBoxSize>(
    () => this.size() ?? this.fieldContext?.size() ?? 'medium',
  );
  protected readonly hasCustomBefore = computed(() => this.customBefore() !== undefined);
  protected readonly isFocused = computed(() => this.focused() && !this.disabled());
  protected readonly canClear = computed(() => !this.disabled() && !this.readonly());

  /** Focuses the inner native `<input>`. */
  override focus(options?: FocusOptions): void {
    this.nativeInput().nativeElement.focus(options);
  }

  protected onFocusIn(): void {
    if (!this.disabled()) {
      this.focused.set(true);
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.hostElement.contains(event.relatedTarget as Node | null)) {
      this.focused.set(false);
    }
  }

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.canClear() && this.value().length > 0) {
      event.preventDefault();
      this.value.set('');
    }
  }

  protected onDismiss(): void {
    if (!this.canClear()) {
      return;
    }
    this.value.set('');
    this.focus();
  }

  protected onBlur(): void {
    this.touch.emit();
  }
}
