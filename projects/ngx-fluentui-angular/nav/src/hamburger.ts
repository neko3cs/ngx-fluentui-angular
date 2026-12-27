import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';

/**
 * Fluent 2 Hamburger following `@fluentui/react-nav` v9.
 *
 * Icon button typically placed in `FuiNavDrawerHeader` or a page header to toggle `FuiNavDrawer`.
 */
@Component({
  selector: 'button[fuiHamburger]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './hamburger.html',
  host: {
    class: 'fui-hamburger',
    type: 'button',
    '[attr.aria-label]': 'resolvedAriaLabel()',
  },
})
export class FuiHamburger {
  /** Accessible label for the toggle button. Defaults to `'Navigation'`. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  /** @internal */
  protected readonly resolvedAriaLabel = computed(() => this.ariaLabel() ?? 'Navigation');
}
