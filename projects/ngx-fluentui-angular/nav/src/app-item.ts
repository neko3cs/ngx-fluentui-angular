import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Fluent 2 AppItem following `@fluentui/react-nav` v9.
 *
 * Interactive application header item (`<a fuiAppItem>` or `<button fuiAppItem>`).
 */
@Component({
  selector: 'button[fuiAppItem], a[fuiAppItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './app-item.html',
  host: {
    class: 'fui-app-item',
  },
})
export class FuiAppItem {}

/**
 * Fluent 2 AppItemStatic following `@fluentui/react-nav` v9.
 *
 * Non-interactive application header item displaying an optional `[fuiNavIcon]` and app name.
 */
@Component({
  selector: 'fui-app-item-static',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './app-item.html',
  host: {
    class: 'fui-app-item-static',
  },
})
export class FuiAppItemStatic {}
