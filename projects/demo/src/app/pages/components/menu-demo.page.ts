import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiButton, FuiMenuButton, FuiSplitButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiDialog,
  FuiDialogActions,
  FuiDialogBody,
  FuiDialogSurface,
  FuiDialogTitle,
  FuiDialogTrigger,
} from '@neko3cs/ngx-fluentui-angular/dialog';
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
import { FluentProvider, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    FluentProvider,
    FuiButton,
    FuiDialog,
    FuiDialogActions,
    FuiDialogBody,
    FuiDialogSurface,
    FuiDialogTitle,
    FuiDialogTrigger,
    FuiMenu,
    FuiMenuButton,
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
    FuiSplitButton,
  ],
  selector: 'app-menu-demo-page',
  templateUrl: './menu-demo.page.html',
})
export class MenuDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly darkTheme = webDarkTheme;
  protected readonly last = signal('none');
  protected readonly dialogOpen = signal(false);
  protected readonly checked = signal<FuiCheckedValues>({ show: ['grid'], size: ['small'] });
  protected readonly iconPath =
    'M10 3a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5h-5.5a.75.75 0 0 1 0-1.5h5.5v-5.5A.75.75 0 0 1 10 3Z';
}
