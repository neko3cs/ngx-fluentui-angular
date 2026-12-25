import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  type FuiCheckedValues,
  FuiMenu,
  FuiMenuDivider,
  FuiMenuGroup,
  FuiMenuGroupHeader,
  FuiMenuItem,
  FuiMenuItemCheckbox,
  FuiMenuItemIcon,
  FuiMenuItemRadio,
  FuiMenuItemSwitch,
  FuiMenuList,
  FuiMenuPopover,
  FuiMenuSplitGroup,
  FuiMenuTrigger,
} from '@neko3cs/ngx-fluentui-angular/menu';

@Component({
  selector: 'sb-menu-matrix',
  imports: [
    FuiMenu,
    FuiMenuDivider,
    FuiMenuGroup,
    FuiMenuGroupHeader,
    FuiMenuItem,
    FuiMenuItemCheckbox,
    FuiMenuItemIcon,
    FuiMenuItemRadio,
    FuiMenuItemSwitch,
    FuiMenuList,
    FuiMenuPopover,
    FuiMenuSplitGroup,
    FuiMenuTrigger,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './menu-matrix.html',
})
export class MenuMatrix {
  protected readonly checked: FuiCheckedValues = {
    check: ['on'],
    radio: ['on'],
    switch: ['on', 'sub', 'disabled-on'],
  };
}
