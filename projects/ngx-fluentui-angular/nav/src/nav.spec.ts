import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { provideRouter, RouterLink } from '@angular/router';
import { describe, expect, it } from 'vitest';
import {
  FuiAppItem,
  FuiAppItemStatic,
  FuiHamburger,
  FuiNav,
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
} from '../public-api';

@Component({
  imports: [
    RouterLink,
    FuiNavDrawer,
    FuiNavDrawerHeader,
    FuiNavDrawerBody,
    FuiNavDrawerFooter,
    FuiAppItem,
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
  template: `
    <button fuiHamburger (click)="open.set(!open())"></button>
    <fui-nav-drawer
      [(open)]="open"
      [(selectedValue)]="selectedValue"
      [(selectedCategoryValue)]="selectedCategoryValue"
      [(openCategories)]="openCategories"
      [multiple]="multiple()"
      [density]="density()"
      [tabbable]="tabbable()"
      aria-label="Primary navigation"
    >
      <fui-nav-drawer-header>
        <button fuiHamburger (click)="open.set(false)"></button>
      </fui-nav-drawer-header>
      <fui-nav-drawer-body>
        <fui-app-item-static>Contoso Portal</fui-app-item-static>
        <a fuiAppItem href="#home">Home App</a>
        <a fuiNavItem value="dashboard" routerLink="/dashboard">Dashboard</a>
        <button fuiNavItem value="disabled-item" disabled>Disabled</button>
        <fui-nav-section-header>Operations</fui-nav-section-header>
        <fui-nav-category value="reports">
          <button fuiNavCategoryItem>Reports</button>
          <fui-nav-sub-item-group>
            <a fuiNavSubItem value="sales" routerLink="/reports/sales">Sales</a>
            <button fuiNavSubItem value="usage">Usage</button>
          </fui-nav-sub-item-group>
        </fui-nav-category>
        <fui-nav-category value="settings">
          <button fuiNavCategoryItem>Settings</button>
          <fui-nav-sub-item-group>
            <button fuiNavSubItem value="profile">Profile</button>
          </fui-nav-sub-item-group>
        </fui-nav-category>
        <fui-nav-divider />
        <fui-split-nav-item>
          <button fuiNavItem value="pinned">Pinned</button>
          <button type="button" fuiSplitNavItemAction>Pin</button>
        </fui-split-nav-item>
      </fui-nav-drawer-body>
      <fui-nav-drawer-footer>
        <button fuiNavItem value="help">Help</button>
      </fui-nav-drawer-footer>
    </fui-nav-drawer>
  `,
})
class NavDrawerHost {
  readonly open = signal(true);
  readonly selectedValue = signal<string | undefined>('dashboard');
  readonly selectedCategoryValue = signal<string | undefined>(undefined);
  readonly openCategories = signal<readonly string[]>([]);
  readonly multiple = signal(false);
  readonly density = signal<FuiNavDensity>('medium');
  readonly tabbable = signal(true);
}

@Component({ template: '' })
class DummyRoutePage {}

@Component({
  selector: 'app-ssr-nav',
  imports: [
    FuiNav,
    FuiNavItem,
    FuiNavCategory,
    FuiNavCategoryItem,
    FuiNavSubItemGroup,
    FuiNavSubItem,
  ],
  template: `
    <fui-nav [selectedValue]="'home'" [openCategories]="['docs']">
      <a fuiNavItem value="home" href="/home">Home</a>
      <fui-nav-category value="docs">
        <button fuiNavCategoryItem>Docs</button>
        <fui-nav-sub-item-group>
          <a fuiNavSubItem value="intro" href="/docs/intro">Intro</a>
        </fui-nav-sub-item-group>
      </fui-nav-category>
    </fui-nav>
  `,
})
class SsrNavApp {}

describe('FuiNav & FuiNavDrawer', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: 'dashboard', component: DummyRoutePage },
          { path: 'reports/sales', component: DummyRoutePage },
        ]),
      ],
    });
    const fixture = TestBed.createComponent(NavDrawerHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return { fixture, host: fixture.componentInstance, root };
  }

  it('marks the active NavItem with aria-current="page" and supports routerLink anchors', () => {
    const { fixture, host, root } = setup();
    const dashboardLink = root.querySelector<HTMLAnchorElement>('a[href="/dashboard"]')!;
    expect(dashboardLink).not.toBeNull();
    expect(dashboardLink.getAttribute('aria-current')).toBe('page');
    expect(dashboardLink.classList.contains('fui-nav-item--selected')).toBe(true);

    // Disabled item does not change selection
    const disabledBtn = Array.from(root.querySelectorAll<HTMLButtonElement>('.fui-nav-item')).find(
      (b) => b.textContent?.trim() === 'Disabled',
    )!;
    disabledBtn.click();
    fixture.detectChanges();
    expect(host.selectedValue()).toBe('dashboard');

    // Density small class
    host.density.set('small');
    fixture.detectChanges();
    expect(dashboardLink.classList.contains('fui-nav-item--small')).toBe(true);
  });

  it('expands/collapses categories, links aria-controls, and highlights collapsed parent category', () => {
    const { fixture, host, root } = setup();
    const categoryButtons = Array.from(
      root.querySelectorAll<HTMLButtonElement>('button.fui-nav-category-item'),
    );
    const groups = Array.from(root.querySelectorAll<HTMLElement>('fui-nav-sub-item-group'));

    expect(categoryButtons.length).toBe(2);
    expect(categoryButtons[0].getAttribute('aria-expanded')).toBe('false');
    expect(categoryButtons[0].getAttribute('aria-controls')).toBe(groups[0].id);
    expect(groups[0].hidden).toBe(true);

    // Expand Reports category
    categoryButtons[0].click();
    fixture.detectChanges();
    expect(host.openCategories()).toEqual(['reports']);
    expect(categoryButtons[0].getAttribute('aria-expanded')).toBe('true');
    expect(groups[0].hidden).toBe(false);

    // Select sub-item "sales" inside Reports
    const salesLink = root.querySelector<HTMLAnchorElement>('a[href="/reports/sales"]')!;
    salesLink.click();
    fixture.detectChanges();
    expect(host.selectedValue()).toBe('sales');
    expect(host.selectedCategoryValue()).toBe('reports');
    expect(salesLink.getAttribute('aria-current')).toBe('page');
    // Open category does not show aria-current while expanded
    expect(categoryButtons[0].getAttribute('aria-current')).toBeNull();

    // Collapse Reports category -> parent category gets aria-current="page"
    categoryButtons[0].click();
    fixture.detectChanges();
    expect(host.openCategories()).toEqual([]);
    expect(categoryButtons[0].getAttribute('aria-current')).toBe('page');
    expect(categoryButtons[0].classList.contains('fui-nav-category-item--selected')).toBe(true);

    // Multiple mode lets both categories stay open
    host.multiple.set(true);
    fixture.detectChanges();
    categoryButtons[0].click();
    categoryButtons[1].click();
    fixture.detectChanges();
    expect(host.openCategories()).toEqual(['reports', 'settings']);
  });

  it('supports tabbable toggle and hamburger drawer open/close', () => {
    const { fixture, host, root } = setup();
    const navContainer = root.querySelector('.fui-nav-drawer__container')!;
    expect(navContainer.hasAttribute('inert')).toBe(false);

    host.tabbable.set(false);
    fixture.detectChanges();
    expect(navContainer.hasAttribute('inert')).toBe(true);

    // Close via inner hamburger
    const drawerHamburger = root.querySelector<HTMLButtonElement>(
      'fui-nav-drawer-header button.fui-hamburger',
    )!;
    drawerHamburger.click();
    fixture.detectChanges();
    expect(host.open()).toBe(false);
  });

  it('renders cleanly under SSR', async () => {
    const html = await renderApplication(
      (context) =>
        bootstrapApplication(
          SsrNavApp,
          { providers: [provideZonelessChangeDetection(), provideServerRendering()] },
          context,
        ),
      { document: '<app-ssr-nav></app-ssr-nav>' },
    );

    expect(html).toContain('fui-nav');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('Intro');
  });
});
