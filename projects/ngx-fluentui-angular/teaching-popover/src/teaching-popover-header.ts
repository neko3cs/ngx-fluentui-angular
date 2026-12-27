import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { FUI_TEACHING_POPOVER_CONTEXT } from './teaching-popover-context';

/**
 * Fluent 2 TeachingPopoverHeader following `@fluentui/react-teaching-popover` v9.
 *
 * Displays a compact eyebrow header with optional `[fuiTeachingPopoverHeaderIcon]`
 * and a dismiss button that closes the enclosing `FuiTeachingPopover`.
 */
@Component({
  selector: 'fui-teaching-popover-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './teaching-popover-header.html',
  host: {
    class: 'fui-teaching-popover-header',
    '[class.fui-teaching-popover-header--brand]': 'isBrand()',
  },
})
export class FuiTeachingPopoverHeader {
  private readonly popover = inject(FUI_TEACHING_POPOVER_CONTEXT, { optional: true });

  /** Renders the dismiss close button. Defaults to `true`. */
  readonly dismissible = input(true, { transform: booleanAttribute });

  /** Accessible label for the dismiss button. Defaults to `'Dismiss'`. */
  readonly dismissLabel = input('Dismiss');

  /** @internal */
  protected readonly isBrand = computed(() => this.popover?.appearance() === 'brand');

  /** @internal */
  protected onDismiss(): void {
    this.popover?.close();
  }
}
