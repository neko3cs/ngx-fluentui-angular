import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import {
  FUI_NAV_CONTEXT,
  type FuiNavCategoryToggleEvent,
  type FuiNavContext,
  type FuiNavDensity,
  type FuiNavSelectEvent,
  updateOpenCategories,
} from './nav-context';

/**
 * Fluent 2 Nav following `@fluentui/react-nav` v9.
 *
 * Coordinates `selectedValue`, `selectedCategoryValue`, `openCategories`, `multiple`,
 * and `density` across child `FuiNavItem`, `FuiNavCategory`, and `FuiNavSubItem` elements.
 */
@Component({
  selector: 'fui-nav, nav[fuiNav]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './nav.css',
  templateUrl: './nav.html',
  providers: [
    {
      provide: FUI_NAV_CONTEXT,
      useFactory: (): FuiNavContext => {
        const nav = inject(FuiNav);
        return {
          selectedValue: nav.selectedValue,
          selectedCategoryValue: nav.selectedCategoryValue,
          openCategories: nav.openCategories,
          multiple: nav.multiple,
          density: nav.density,
          selectItem: (value, categoryValue, event) => nav.selectItem(value, categoryValue, event),
          toggleCategory: (categoryValue, event) => nav.toggleCategory(categoryValue, event),
        };
      },
    },
  ],
  host: {
    class: 'fui-nav',
    role: 'navigation',
  },
})
export class FuiNav {
  /** Currently selected navigation item value. Supports `[(selectedValue)]`. */
  readonly selectedValue = model<string | undefined>(undefined);

  /** Category value containing the selected sub-item. Supports `[(selectedCategoryValue)]`. */
  readonly selectedCategoryValue = model<string | undefined>(undefined);

  /** Currently expanded category values. Supports `[(openCategories)]`. */
  readonly openCategories = model<readonly string[]>([]);

  /** Allows multiple categories to be expanded at once. */
  readonly multiple = input(false, { transform: booleanAttribute });

  /** Vertical padding density (`'medium' | 'small'`). Defaults to `'medium'`. */
  readonly density = input<FuiNavDensity>('medium');

  /** Emits when a navigation item or sub-item is selected. */
  readonly navItemSelect = output<FuiNavSelectEvent>();

  /** Emits when a navigation category is expanded or collapsed. */
  readonly navCategoryToggle = output<FuiNavCategoryToggleEvent>();

  /** @internal */
  selectItem(value: string, categoryValue: string | undefined, event: Event): void {
    this.selectedValue.set(value);
    this.selectedCategoryValue.set(categoryValue);
    this.navItemSelect.emit({ value, categoryValue, event });
  }

  /** @internal */
  toggleCategory(categoryValue: string, event: Event): void {
    const next = updateOpenCategories(categoryValue, this.openCategories(), this.multiple());
    this.openCategories.set(next);
    this.navCategoryToggle.emit({ categoryValue, openCategories: next, event });
  }
}
