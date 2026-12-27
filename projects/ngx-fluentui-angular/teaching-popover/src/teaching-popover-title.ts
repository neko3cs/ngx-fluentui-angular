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
 * Fluent 2 TeachingPopoverTitle following `@fluentui/react-teaching-popover` v9.
 *
 * Displays the main heading inside a `FuiTeachingPopoverSurface`, with an optional
 * dismiss button when `FuiTeachingPopoverHeader` is not used.
 */
@Component({
  selector: 'fui-teaching-popover-title',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './teaching-popover-title.html',
  host: {
    class: 'fui-teaching-popover-title',
    '[class.fui-teaching-popover-title--brand]': 'isBrand()',
  },
})
export class FuiTeachingPopoverTitle {
  private readonly popover = inject(FUI_TEACHING_POPOVER_CONTEXT, { optional: true });

  /** Renders a dismiss button inside the title row. Defaults to `false`. */
  readonly dismissible = input(false, { transform: booleanAttribute });

  /** Accessible label for the dismiss button. Defaults to `'Dismiss'`. */
  readonly dismissLabel = input('Dismiss');

  /** @internal */
  protected readonly isBrand = computed(() => this.popover?.appearance() === 'brand');

  /** @internal */
  protected onDismiss(): void {
    this.popover?.close();
  }
}
