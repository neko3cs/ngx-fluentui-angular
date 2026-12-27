import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import {
  FuiAppItemStatic,
  FuiHamburger,
  FuiNavCategory,
  FuiNavCategoryItem,
  type FuiNavDensity,
  FuiNavDivider,
  FuiNavDrawer,
  FuiNavDrawerBody,
  FuiNavDrawerFooter,
  FuiNavDrawerHeader,
  FuiNavItem,
  FuiNavSectionHeader,
  FuiNavSubItem,
  FuiNavSubItemGroup,
} from '@neko3cs/ngx-fluentui-angular/nav';

@Component({
  selector: 'sb-nav-playground',
  imports: [
    FuiNavDrawer,
    FuiNavDrawerHeader,
    FuiNavDrawerBody,
    FuiNavDrawerFooter,
    FuiAppItemStatic,
    FuiHamburger,
    FuiNavItem,
    FuiNavCategory,
    FuiNavCategoryItem,
    FuiNavSubItemGroup,
    FuiNavSubItem,
    FuiNavSectionHeader,
    FuiNavDivider,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nav-playground.html',
})
export class NavPlayground {
  readonly density = input<FuiNavDensity>('medium');
  readonly multiple = input(false);
  readonly open = input(true);

  protected readonly selectedValue = signal<string | undefined>('1');
  protected readonly openCategories = signal<readonly string[]>(['reports']);
}
