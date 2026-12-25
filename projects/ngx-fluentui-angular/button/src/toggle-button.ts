import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
  model,
} from '@angular/core';
import { FuiButton } from './button';

/**
 * Fluent 2 ToggleButton following `@fluentui/react-components` v9: a button with an on/off state,
 * exposed through `aria-pressed` and the two-way bindable `checked`.
 * Supports every input of {@link FuiButton}.
 */
@Component({
  selector: 'button[fuiToggleButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./button.css', './toggle-button.css'],
  templateUrl: './button.html',
  host: {
    class: 'fui-toggle-button',
    '[class.fui-toggle-button--checked]': 'checked()',
    '[class.fui-toggle-button--accessible]': 'isAccessible()',
    '[attr.aria-pressed]': "checked() ? 'true' : 'false'",
    '(click)': 'toggle()',
  },
})
export class FuiToggleButton extends FuiButton {
  /** Whether the button is pressed (two-way bindable). */
  readonly checked = model<boolean>(false);

  /** Uses the brand color for the checked state to increase contrast with the unchecked state. */
  readonly isAccessible = input(false, { transform: booleanAttribute });

  // Clicks on disabled buttons never get here: FuiActionElement stops them in the capture phase.
  protected toggle(): void {
    this.checked.update((checked) => !checked);
  }
}
