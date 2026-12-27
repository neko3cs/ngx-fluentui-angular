import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  FuiBreadcrumb,
  FuiBreadcrumbButton,
  FuiBreadcrumbDivider,
  FuiBreadcrumbItem,
} from '@neko3cs/ngx-fluentui-angular/breadcrumb';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiMenu,
  FuiMenuItem,
  FuiMenuList,
  FuiMenuPopover,
  FuiMenuTrigger,
} from '@neko3cs/ngx-fluentui-angular/menu';
import {
  FuiOverflow,
  FuiOverflowDivider,
  FuiOverflowItem,
  FuiOverflowMenu,
} from '@neko3cs/ngx-fluentui-angular/overflow';
import { FuiTab, FuiTabList } from '@neko3cs/ngx-fluentui-angular/tabs';
import {
  FuiToolbar,
  FuiToolbarButton,
  FuiToolbarDivider,
} from '@neko3cs/ngx-fluentui-angular/toolbar';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuiButton,
    FuiOverflow,
    FuiOverflowItem,
    FuiOverflowDivider,
    FuiOverflowMenu,
    FuiToolbar,
    FuiToolbarButton,
    FuiToolbarDivider,
    FuiTabList,
    FuiTab,
    FuiBreadcrumb,
    FuiBreadcrumbItem,
    FuiBreadcrumbButton,
    FuiBreadcrumbDivider,
    FuiMenu,
    FuiMenuTrigger,
    FuiMenuPopover,
    FuiMenuList,
    FuiMenuItem,
  ],
  selector: 'app-overflow-demo-page',
  templateUrl: './overflow-demo.page.html',
})
export class OverflowDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly containerWidth = signal(360);
  protected readonly selectedTab = signal<string | undefined>('tab-1');

  protected readonly toolbarItems = [
    { id: 'save', label: 'Save', priority: 3, pinned: true, groupId: 'file' },
    { id: 'copy', label: 'Copy', priority: 2, pinned: false, groupId: 'file' },
    { id: 'paste', label: 'Paste', priority: 1, pinned: false, groupId: 'edit' },
    { id: 'cut', label: 'Cut', priority: 0, pinned: false, groupId: 'edit' },
    { id: 'share', label: 'Share', priority: 2, pinned: false, groupId: 'share' },
    { id: 'export', label: 'Export', priority: -1, pinned: false, groupId: 'share' },
  ];

  protected readonly tabs = [
    { id: 'tab-1', label: 'Overview' },
    { id: 'tab-2', label: 'Analytics' },
    { id: 'tab-3', label: 'Reports' },
    { id: 'tab-4', label: 'Integrations' },
    { id: 'tab-5', label: 'Settings' },
  ];

  protected readonly crumbs = [
    { id: 'root', label: 'Home', priority: 10 },
    { id: 'org', label: 'Contoso', priority: 1 },
    { id: 'dept', label: 'Engineering', priority: 2 },
    { id: 'proj', label: 'Fluent UI', priority: 3 },
    { id: 'leaf', label: 'Overflow', priority: 10 },
  ];

  protected onWidthChange(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.containerWidth.set(value);
  }
}
