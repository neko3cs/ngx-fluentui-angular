import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  type FuiToastPosition,
  FuiToastService,
  FuiToaster,
} from '@neko3cs/ngx-fluentui-angular/toast';
import { TOAST_INTENTS } from './toast-options';

@Component({
  selector: 'sb-toast-playground',
  imports: [FuiButton, FuiToaster],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toast-playground.html',
})
export class ToastPlayground {
  readonly inline = input(false);
  readonly position = input<FuiToastPosition>('bottom-end');
  readonly timeout = input(3000);

  protected readonly toast = inject(FuiToastService);
  protected readonly intents = TOAST_INTENTS;
}
