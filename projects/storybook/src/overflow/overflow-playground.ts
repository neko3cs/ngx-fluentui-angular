import { ChangeDetectionStrategy, Component, input } from '@angular/core';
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
  type FuiOverflowDirection,
  FuiOverflowItem,
  FuiOverflowMenu,
} from '@neko3cs/ngx-fluentui-angular/overflow';
import { OVERFLOW_DEMO_ITEMS } from './overflow-options';

@Component({
  selector: 'sb-overflow-playground',
  imports: [
    FuiButton,
    FuiOverflow,
    FuiOverflowItem,
    FuiOverflowMenu,
    FuiMenu,
    FuiMenuTrigger,
    FuiMenuPopover,
    FuiMenuList,
    FuiMenuItem,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './overflow-playground.html',
})
export class OverflowPlayground {
  readonly width = input(320);
  readonly overflowDirection = input<FuiOverflowDirection>('end');
  readonly minimumVisible = input(1);
  protected readonly items = OVERFLOW_DEMO_ITEMS;
}
