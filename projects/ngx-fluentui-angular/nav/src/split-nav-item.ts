import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Fluent 2 SplitNavItem following `@fluentui/react-nav` v9.
 *
 * Wraps a primary `FuiNavItem` alongside secondary action buttons (`[fuiSplitNavItemAction]`)
 * revealed on hover or `:focus-within`.
 */
@Component({
  selector: 'fui-split-nav-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './split-nav-item.html',
  host: {
    class: 'fui-split-nav-item',
  },
})
export class FuiSplitNavItem {}
