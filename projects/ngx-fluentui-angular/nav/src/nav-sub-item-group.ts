import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject } from '@angular/core';
import { FUI_NAV_CATEGORY_CONTEXT } from './nav-context';

/**
 * Fluent 2 NavSubItemGroup following `@fluentui/react-nav` v9.
 *
 * Collapsible container for `FuiNavSubItem` entries inside a `FuiNavCategory`.
 */
@Component({
  selector: 'fui-nav-sub-item-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './nav-content.html',
  host: {
    class: 'fui-nav-sub-item-group',
    role: 'group',
    '[attr.id]': 'subItemGroupId()',
    '[hidden]': '!open()',
    '[attr.inert]': "!open() ? '' : null",
  },
})
export class FuiNavSubItemGroup {
  private readonly category = inject(FUI_NAV_CATEGORY_CONTEXT);

  /** @internal */
  protected readonly open = this.category.open;

  /** @internal */
  protected readonly subItemGroupId = this.category.subItemGroupId;
}
