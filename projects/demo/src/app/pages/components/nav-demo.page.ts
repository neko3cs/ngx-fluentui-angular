import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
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
  FuiSplitNavItem,
} from '@neko3cs/ngx-fluentui-angular/nav';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuiButton,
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
    FuiSplitNavItem,
  ],
  selector: 'app-nav-demo-page',
  templateUrl: './nav-demo.page.html',
})
export class NavDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly open = signal(true);
  protected readonly selectedValue = signal<string | undefined>('dashboard');
  protected readonly selectedCategoryValue = signal<string | undefined>(undefined);
  protected readonly openCategories = signal<readonly string[]>(['reports']);
  protected readonly density = signal<FuiNavDensity>('medium');
  protected readonly multiple = signal(false);

  protected toggleDensity(): void {
    this.density.update((d) => (d === 'medium' ? 'small' : 'medium'));
  }
}
