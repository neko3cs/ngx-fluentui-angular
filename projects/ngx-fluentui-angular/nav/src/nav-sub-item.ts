import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { FUI_NAV_CATEGORY_CONTEXT, FUI_NAV_CONTEXT } from './nav-context';

/**
 * Fluent 2 NavSubItem following `@fluentui/react-nav` v9.
 *
 * Apply to `<button fuiNavSubItem>` or `<a fuiNavSubItem>` (compatible with `href` and Angular `routerLink`).
 */
@Component({
  selector: 'button[fuiNavSubItem], a[fuiNavSubItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './nav-content.html',
  host: {
    class: 'fui-nav-sub-item',
    '[class.fui-nav-sub-item--selected]': 'selected()',
    '[class.fui-nav-sub-item--small]': "density() === 'small'",
    '[class.fui-nav-sub-item--disabled]': 'disabled()',
    '[attr.aria-current]': "selected() ? 'page' : null",
    '[attr.aria-disabled]': "disabled() ? 'true' : null",
    '(click)': 'onClick($event)',
  },
})
export class FuiNavSubItem {
  private readonly nav = inject(FUI_NAV_CONTEXT);
  private readonly category = inject(FUI_NAV_CATEGORY_CONTEXT, { optional: true });

  /** Unique value identifying this sub-item. */
  readonly value = input.required<string>();

  /** Disables interaction with this sub-item. */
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
    this.nav.selectItem(this.value(), this.category?.value(), event);
  }
}
