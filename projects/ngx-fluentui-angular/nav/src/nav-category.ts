import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FUI_NAV_CATEGORY_CONTEXT,
  FUI_NAV_CONTEXT,
  type FuiNavCategoryContext,
} from './nav-context';

/**
 * Fluent 2 NavCategory following `@fluentui/react-nav` v9.
 *
 * Groups a `FuiNavCategoryItem` header button and its collapsible `FuiNavSubItemGroup`.
 */
@Component({
  selector: 'fui-nav-category',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './nav-content.html',
  providers: [
    {
      provide: FUI_NAV_CATEGORY_CONTEXT,
      useFactory: (): FuiNavCategoryContext => {
        const category = inject(FuiNavCategory);
        return {
          value: category.value,
          open: category.open,
          subItemGroupId: category.subItemGroupId,
        };
      },
    },
  ],
  host: {
    class: 'fui-nav-category',
    '[class.fui-nav-category--open]': 'open()',
  },
})
export class FuiNavCategory {
  private readonly nav = inject(FUI_NAV_CONTEXT);
  private readonly idGenerator = inject(FuiIdGenerator);
  private readonly generatedGroupId = this.idGenerator.next('fui-nav-sub-group');

  /** Unique value identifying this category within its parent `FuiNav` / `FuiNavDrawer`. */
  readonly value = input.required<string>();

  /** Whether this category is currently expanded. */
  readonly open = computed(() => this.nav.openCategories().includes(this.value()));

  /** @internal */
  readonly subItemGroupId = computed(() => this.generatedGroupId);
}
