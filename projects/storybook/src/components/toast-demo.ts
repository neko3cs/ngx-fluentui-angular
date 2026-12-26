import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  type FuiToastIntent,
  type FuiToastPosition,
  FuiToastService,
  FuiToaster,
} from '@neko3cs/ngx-fluentui-angular/toast';

@Component({
  selector: 'sb-toast-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton, FuiToaster],
  templateUrl: './toast-demo.html',
})
export class ToastDemo {
  readonly intent = input<FuiToastIntent>('info');
  readonly position = input<FuiToastPosition>('bottom-end');
  readonly message = input('File saved successfully.');
  readonly inline = input(true);

  private readonly toast = inject(FuiToastService);
  protected readonly toasterId = `sb-toast-${Math.random().toString(36).slice(2, 8)}`;

  protected dispatch(): void {
    this.toast.dispatchToast(this.message(), {
      toasterId: this.toasterId,
      intent: this.intent(),
      position: this.position(),
    });
  }

  protected dismissAll(): void {
    this.toast.dismissAllToasts(this.toasterId);
  }
}
