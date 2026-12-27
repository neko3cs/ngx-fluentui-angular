import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  input,
  model,
  numberAttribute,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';

/** Visual appearance for {@link FuiTextarea}, matching `@fluentui/react-components` v9. */
export type FuiTextareaAppearance = 'outline' | 'filled-darker' | 'filled-lighter';

/** Size variant for {@link FuiTextarea}. */
export type FuiTextareaSize = 'small' | 'medium' | 'large';

/** Directions in which the user can resize {@link FuiTextarea}. */
export type FuiTextareaResize = 'none' | 'horizontal' | 'vertical' | 'both';

const optionalNumber = (value: unknown): number | undefined =>
  value == null || value === '' ? undefined : numberAttribute(value);

/**
 * Fluent 2 Textarea following `@fluentui/react-components` v9, implementing the Signal Forms
 * `FormValueControl<string>` contract (usable with `[formField]` or standalone `[(value)]`).
 *
 * Inside `<fui-field>`, `id`, `aria-*`, `required` and `size` are applied to the inner native
 * `<textarea>` automatically. Explicit `id` / `aria-*` attributes are forwarded to it.
 */
@Component({
  selector: 'fui-textarea',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './textarea.css',
  templateUrl: './textarea.html',
  host: {
    class: 'fui-textarea',
    '[class.fui-textarea--filled-darker]': "appearance() === 'filled-darker'",
    '[class.fui-textarea--filled-lighter]': "appearance() === 'filled-lighter'",
    '[class.fui-textarea--small]': "resolvedSize() === 'small'",
    '[class.fui-textarea--large]': "resolvedSize() === 'large'",
    '[class.fui-textarea--disabled]': 'disabled()',
    '[class.fui-textarea--invalid]': 'resolvedInvalid()',
  },
})
export class FuiTextarea extends FuiFormControlBase implements FormValueControl<string> {
  private readonly nativeTextarea =
    viewChild.required<ElementRef<HTMLTextAreaElement>>('nativeTextarea');

  /** Current text value (two-way bindable; synced by `[formField]`). */
  readonly value = model<string>('');

  /** Visual appearance. Defaults to `'outline'`. */
  readonly appearance = input<FuiTextareaAppearance>('outline');

  /** Size. Falls back to the enclosing `<fui-field>` size, then `'medium'`. */
  readonly size = input<FuiTextareaSize | undefined>(undefined);

  /** Directions in which the user can resize the control. Defaults to `'none'`. */
  readonly resize = input<FuiTextareaResize>('none');

  readonly placeholder = input<string>('');

  /** Number of visible text lines. */
  readonly rows = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  readonly minLength = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  readonly maxLength = input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  protected readonly resolvedSize = computed<FuiTextareaSize>(
    () => this.size() ?? this.fieldContext?.size() ?? 'medium',
  );

  /** Focuses the inner native `<textarea>`. */
  override focus(options?: FocusOptions): void {
    this.nativeTextarea().nativeElement.focus(options);
  }

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLTextAreaElement).value);
  }
}
