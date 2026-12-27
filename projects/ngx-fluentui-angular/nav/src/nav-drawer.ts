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
  FuiDrawer,
  FuiDrawerContent,
  type FuiDrawerPosition,
  type FuiDrawerSize,
  type FuiDrawerType,
} from '@neko3cs/ngx-fluentui-angular/drawer';
import {
  FUI_NAV_CONTEXT,
  type FuiNavCategoryToggleEvent,
  type FuiNavContext,
  type FuiNavDensity,
  type FuiNavSelectEvent,
  updateOpenCategories,
} from './nav-context';

/**
 * Fluent 2 NavDrawer following `@fluentui/react-nav` v9.
 *
 * Combines `FuiDrawer` (`inline` or `overlay`) with `FuiNav` selection and category state.
 */
@Component({
  selector: 'fui-nav-drawer',
  imports: [FuiDrawer, FuiDrawerContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './nav.css',
  templateUrl: './nav-drawer.html',
  providers: [
    {
      provide: FUI_NAV_CONTEXT,
      useFactory: (): FuiNavContext => {
        const drawer = inject(FuiNavDrawer);
        return {
          selectedValue: drawer.selectedValue,
          selectedCategoryValue: drawer.selectedCategoryValue,
          openCategories: drawer.openCategories,
          multiple: drawer.multiple,
          density: drawer.density,
          selectItem: (value, categoryValue, event) =>
            drawer.selectItem(value, categoryValue, event),
          toggleCategory: (categoryValue, event) => drawer.toggleCategory(categoryValue, event),
        };
      },
    },
  ],
  host: {
    class: 'fui-nav-drawer',
    '[class.fui-nav-drawer--default-width]': '!size()',
  },
})
export class FuiNavDrawer {
  /** Whether the navigation drawer is open. Supports `[(open)]`. */
  readonly open = model(false);

  /** Drawer presentation (`'inline' | 'overlay'`). Defaults to `'inline'`. */
  readonly type = input<FuiDrawerType>('inline');

  /** Edge to attach the drawer to. Defaults to `'start'`. */
  readonly position = input<FuiDrawerPosition>('start');

  /** Optional drawer size; defaults to Fluent 2 NavDrawer width (`260px`) when omitted. */
  readonly size = input<FuiDrawerSize | undefined>(undefined);

  /** Displays a separator border on inline drawers. */
  readonly separator = input(false, { transform: booleanAttribute });

  /** Controls whether drawer navigation items are keyboard-tabbable. Defaults to `true`. */
  readonly tabbable = input(true, { transform: booleanAttribute });

  /** Accessible label for the navigation landmark. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  /** Currently selected navigation item value. */
  readonly selectedValue = model<string | undefined>(undefined);

  /** Category value containing the selected sub-item. */
  readonly selectedCategoryValue = model<string | undefined>(undefined);

  /** Currently expanded category values. */
  readonly openCategories = model<readonly string[]>([]);

  /** Allows multiple categories to be expanded simultaneously. */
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
