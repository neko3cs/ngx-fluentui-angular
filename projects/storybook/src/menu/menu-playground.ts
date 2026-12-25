import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiMenu,
  FuiMenuItem,
  FuiMenuItemSwitch,
  FuiMenuList,
  FuiMenuPopover,
  FuiMenuSplitGroup,
  FuiMenuTrigger,
} from '@neko3cs/ngx-fluentui-angular/menu';

@Component({
  selector: 'sb-menu-playground',
  imports: [
    FuiButton,
    FuiMenu,
    FuiMenuItem,
    FuiMenuItemSwitch,
    FuiMenuList,
    FuiMenuPopover,
    FuiMenuSplitGroup,
    FuiMenuTrigger,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './menu-playground.html',
})
export class MenuPlayground {
  readonly inline = input(false);
  readonly openOnHover = input(false);
  readonly persistOnItemClick = input(false);
  readonly hasIcons = input(false);
  readonly hasCheckmarks = input(false);
  readonly safeZone = input(false);
}
