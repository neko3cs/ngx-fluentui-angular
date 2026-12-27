import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  computed,
  contentChild,
  input,
  model,
  numberAttribute,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';

/** Visual appearance for {@link FuiSearchBox}, matching `@fluentui/react-components` v9. */
export type FuiSearchBoxAppearance = 'outline' | 'underline' | 'filled-darker' | 'filled-lighter';

/** Size variant for {@link FuiSearchBox}. */
export type FuiSearchBoxSize = 'small' | 'medium' | 'large';

const optionalNumber = (value: unknown): number | undefined =>
  value == null || value === '' ? undefined : numberAttribute(value);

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
 * whenever a non-empty value can be cleared. Clicking the dismiss button or pressing `Escape`
 * clears the value and keeps focus on the inner `<input>`.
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
    '[class.fui-search-box--disabled]': 'disabled()',
    '[class.fui-search-box--readonly]': 'readonly()',
    '[class.fui-search-box--invalid]': 'resolvedInvalid()',
  },
})
export class FuiSearchBox extends FuiFormControlBase implements FormValueControl<string> {
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>('nativeInput');
  private readonly customBefore = contentChild(FuiSearchBoxContentBefore);

  /** Current search query (two-way bindable; synced by `[formField]`). */
  readonly value = model<string>('');

  /** Visual appearance. Defaults to `'outline'`. */
  readonly appearance = input<FuiSearchBoxAppearance>('outline');

  /** Size. Falls back to the enclosing `<fui-field>` size, then `'medium'`. */
  readonly size = input<FuiSearchBoxSize | undefined>(undefined);

  readonly placeholder = input<string>('');
  readonly autocomplete = input<string>('');
  readonly inputMode = input<string>('', { alias: 'inputmode' });

  /** Accessible label for the dismiss (clear) button. Defaults to `'Clear'`. */
  readonly clearLabel = input<string>('Clear');

  readonly minLength = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  readonly maxLength = input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  protected readonly resolvedSize = computed<FuiSearchBoxSize>(
    () => this.size() ?? this.fieldContext?.size() ?? 'medium',
  );
  protected readonly hasCustomBefore = computed(() => this.customBefore() !== undefined);
  protected readonly showDismiss = computed(
    () => this.value().length > 0 && !this.disabled() && !this.readonly(),
  );

  /** Focuses the inner native `<input>`. */
  override focus(options?: FocusOptions): void {
    this.nativeInput().nativeElement.focus(options);
  }

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.showDismiss()) {
      event.preventDefault();
      this.value.set('');
    }
  }

  protected onDismiss(): void {
    if (!this.showDismiss()) {
      return;
    }
    this.value.set('');
    this.focus();
  }

  protected onBlur(): void {
    this.touch.emit();
  }
}
