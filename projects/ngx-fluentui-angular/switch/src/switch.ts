import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  input,
  model,
  viewChild,
} from '@angular/core';
import type { FormCheckboxControl } from '@angular/forms/signals';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';

/** Label placement relative to the track of {@link FuiSwitch}. */
export type FuiSwitchLabelPosition = 'above' | 'after' | 'before';

/** Size variant for {@link FuiSwitch}, matching `@fluentui/react-components` v9. */
export type FuiSwitchSize = 'small' | 'medium';

/**
 * Fluent 2 Switch following `@fluentui/react-components` v9, implementing the Signal Forms
 * `FormCheckboxControl` contract (usable with `[formField]` or standalone `[(checked)]`).
 *
 * Renders a native checkbox with `role="switch"`, so Space toggling and form submission are native.
 * The label can be supplied with the `label` input and/or projected content.
 */
@Component({
  selector: 'fui-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './switch.css',
  templateUrl: './switch.html',
  host: {
    class: 'fui-switch',
    '[class.fui-switch--small]': "resolvedSize() === 'small'",
    '[class.fui-switch--label-before]': "labelPosition() === 'before'",
    '[class.fui-switch--label-above]': "labelPosition() === 'above'",
    '[class.fui-switch--checked]': 'checked()',
    '[class.fui-switch--disabled]': 'disabled()',
    '[class.fui-switch--readonly]': 'readonly()',
  },
})
export class FuiSwitch extends FuiFormControlBase implements FormCheckboxControl {
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>('nativeInput');

  /** On/off state (two-way bindable; synced by `[formField]`). */
  readonly checked = model<boolean>(false);

  /** Label text. Can be combined with projected content. */
  readonly label = input<string>('');

  /** Label placement. Defaults to `'after'`. */
  readonly labelPosition = input<FuiSwitchLabelPosition>('after');

  /** Size. Falls back to `'small'` when the enclosing `<fui-field>` is `'small'`, else `'medium'`. */
  readonly size = input<FuiSwitchSize | undefined>(undefined);

  protected readonly resolvedSize = computed<FuiSwitchSize>(
    () => this.size() ?? (this.fieldContext?.size() === 'small' ? 'small' : 'medium'),
  );

  /** Focuses the inner native `<input>`. */
  override focus(options?: FocusOptions): void {
    this.nativeInput().nativeElement.focus(options);
  }

  /** Native `readonly` is not honored by checkboxes, so cancel the toggle (click and Space). */
  protected onClick(event: Event): void {
    if (this.readonly()) {
      event.preventDefault();
    }
  }

  protected onChange(event: Event): void {
    this.checked.set((event.target as HTMLInputElement).checked);
  }
}
