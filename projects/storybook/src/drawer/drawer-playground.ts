import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiDrawer,
  FuiDrawerBody,
  FuiDrawerContent,
  FuiDrawerFooter,
  FuiDrawerHeader,
  FuiDrawerHeaderTitle,
  type FuiDrawerPosition,
  type FuiDrawerSize,
  type FuiDrawerType,
} from '@neko3cs/ngx-fluentui-angular/drawer';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';

@Component({
  selector: 'sb-drawer-playground',
  imports: [
    FuiButton,
    FuiDrawer,
    FuiDrawerBody,
    FuiDrawerContent,
    FuiDrawerFooter,
    FuiDrawerHeader,
    FuiDrawerHeaderTitle,
    FuiInput,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './drawer-playground.html',
})
export class DrawerPlayground {
  readonly type = input<FuiDrawerType>('overlay');
  readonly position = input<FuiDrawerPosition>('start');
  readonly size = input<FuiDrawerSize>('small');
  readonly separator = input(false);
  readonly unmountOnClose = input(true);
  readonly mountNode = input(true);

  protected readonly open = signal(false);
  protected readonly lines = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
}
