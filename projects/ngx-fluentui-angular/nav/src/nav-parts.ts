import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** Header area of {@link FuiNavDrawer}. */
@Component({
  selector: 'fui-nav-drawer-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './nav-content.html',
  host: { class: 'fui-nav-drawer-header' },
})
export class FuiNavDrawerHeader {}

/** Scrollable body area of {@link FuiNavDrawer}. */
@Component({
  selector: 'fui-nav-drawer-body',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './nav-content.html',
  host: { class: 'fui-nav-drawer-body' },
})
export class FuiNavDrawerBody {}

/** Footer area of {@link FuiNavDrawer}. */
@Component({
  selector: 'fui-nav-drawer-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './nav-content.html',
  host: { class: 'fui-nav-drawer-footer' },
})
export class FuiNavDrawerFooter {}

/** Section heading inside {@link FuiNav} or {@link FuiNavDrawer}. */
@Component({
  selector: 'fui-nav-section-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './nav-content.html',
  host: { class: 'fui-nav-section-header' },
})
export class FuiNavSectionHeader {}

/** Horizontal separator inside {@link FuiNav} or {@link FuiNavDrawer}. */
@Component({
  selector: 'fui-nav-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './nav-content.html',
  host: {
    class: 'fui-nav-divider',
    role: 'separator',
  },
})
export class FuiNavDivider {}
