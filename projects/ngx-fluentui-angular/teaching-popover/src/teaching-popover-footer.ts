import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import {
  FUI_TEACHING_POPOVER_CONTEXT,
  type FuiTeachingPopoverFooterLayout,
} from './teaching-popover-context';

/**
 * Fluent 2 TeachingPopoverFooter following `@fluentui/react-teaching-popover` v9.
 *
 * Displays primary and optional secondary action buttons in horizontal or vertical layout.
 */
@Component({
  selector: 'fui-teaching-popover-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './teaching-popover-footer.html',
  host: {
    class: 'fui-teaching-popover-footer',
    '[class.fui-teaching-popover-footer--horizontal]': "footerLayout() === 'horizontal'",
    '[class.fui-teaching-popover-footer--vertical]': "footerLayout() === 'vertical'",
  },
})
export class FuiTeachingPopoverFooter {
  private readonly popover = inject(FUI_TEACHING_POPOVER_CONTEXT, { optional: true });

  /** Button arrangement (`'horizontal' | 'vertical'`). Defaults to `'horizontal'`. */
  readonly footerLayout = input<FuiTeachingPopoverFooterLayout>('horizontal');

  /** Label for the primary action button. */
  readonly primary = input<string | undefined>(undefined);

  /** Label for the optional secondary action button. */
  readonly secondary = input<string | undefined>(undefined);

  /** Closes the enclosing `FuiTeachingPopover` when the primary button is clicked. Defaults to `true`. */
  readonly closeOnPrimary = input(true, { transform: booleanAttribute });

  /** Emits when the primary action button is clicked. */
  readonly primaryClick = output<MouseEvent>();

  /** Emits when the secondary action button is clicked. */
  readonly secondaryClick = output<MouseEvent>();

  /** @internal */
  protected readonly isBrand = computed(() => this.popover?.appearance() === 'brand');

  /** @internal */
  protected onPrimaryClick(event: MouseEvent): void {
    this.primaryClick.emit(event);
    if (!event.defaultPrevented && this.closeOnPrimary()) {
      this.popover?.close();
    }
  }
}
