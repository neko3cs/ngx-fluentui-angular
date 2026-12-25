import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  input,
} from '@angular/core';
import { FuiButton } from './button';

/** Marks an element to be projected into the secondary content slot of {@link FuiCompoundButton}. */
@Directive({ selector: '[fuiButtonSecondaryContent]' })
export class FuiButtonSecondaryContent {}

/**
 * Fluent 2 CompoundButton following `@fluentui/react-components` v9: a button with a second line of
 * descriptive text, given with `secondaryContent` or a `[fuiButtonSecondaryContent]` element.
 * Supports every input of {@link FuiButton}.
 */
@Component({
  selector: 'button[fuiCompoundButton], a[fuiCompoundButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./button.css', './compound-button.css'],
  templateUrl: './compound-button.html',
  host: { class: 'fui-compound-button' },
})
export class FuiCompoundButton extends FuiButton {
  /** Secondary text displayed below the button label. */
  readonly secondaryContent = input<string>('');
}
