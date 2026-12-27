import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
} from '@angular/core';
import { FUI_NAV_CATEGORY_CONTEXT, FUI_NAV_CONTEXT } from './nav-context';

/**
 * Fluent 2 NavCategoryItem following `@fluentui/react-nav` v9.
 *
 * Expandable category button inside `FuiNavCategory` with `aria-expanded`,
 * `aria-controls`, and `aria-current="page"` when collapsed with an active sub-item.
 */
@Component({
  selector: 'button[fuiNavCategoryItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './nav-category-item.html',
  host: {
    class: 'fui-nav-category-item',
    type: 'button',
    '[class.fui-nav-category-item--open]': 'open()',
    '[class.fui-nav-category-item--selected]': 'selected()',
    '[class.fui-nav-category-item--small]': "density() === 'small'",
    '[attr.aria-expanded]': "open() ? 'true' : 'false'",
    '[attr.aria-controls]': 'subItemGroupId()',
    '[attr.aria-current]': "selected() ? 'page' : null",
    '(click)': 'onClick($event)',
  },
})
export class FuiNavCategoryItem {
  private readonly nav = inject(FUI_NAV_CONTEXT);
  private readonly category = inject(FUI_NAV_CATEGORY_CONTEXT);

  /** @internal */
  protected readonly open = this.category.open;

  /** @internal */
  protected readonly subItemGroupId = this.category.subItemGroupId;

  /** @internal */
  protected readonly density = this.nav.density;

  /** Shows selected state when this category owns the active sub-item and is collapsed. */
  protected readonly selected = computed(
    () => this.nav.selectedCategoryValue() === this.category.value() && !this.open(),
  );

  /** @internal */
  protected onClick(event: MouseEvent): void {
    if (event.defaultPrevented) {
      return;
    }
    this.nav.toggleCategory(this.category.value(), event);
  }
}
