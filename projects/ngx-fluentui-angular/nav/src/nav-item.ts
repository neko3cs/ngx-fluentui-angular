import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { FUI_NAV_CONTEXT } from './nav-context';

/**
 * Fluent 2 NavItem following `@fluentui/react-nav` v9.
 *
 * Apply to `<button fuiNavItem>` or `<a fuiNavItem>` (compatible with `href` and Angular `routerLink`).
 */
@Component({
  selector: 'button[fuiNavItem], a[fuiNavItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './nav-item.html',
  host: {
    class: 'fui-nav-item',
    '[class.fui-nav-item--selected]': 'selected()',
    '[class.fui-nav-item--small]': "density() === 'small'",
    '[class.fui-nav-item--disabled]': 'disabled()',
    '[attr.aria-current]': "selected() ? 'page' : null",
    '[attr.aria-disabled]': "disabled() ? 'true' : null",
    '(click)': 'onClick($event)',
  },
})
export class FuiNavItem {
  private readonly nav = inject(FUI_NAV_CONTEXT);

  /** Unique value identifying this navigation item. */
  readonly value = input.required<string>();

  /** Disables interaction with this navigation item. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** @internal */
  protected readonly selected = computed(() => this.nav.selectedValue() === this.value());

  /** @internal */
  protected readonly density = this.nav.density;

  /** @internal */
  protected onClick(event: Event): void {
    if (this.disabled()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    this.nav.selectItem(this.value(), undefined, event);
  }
}
