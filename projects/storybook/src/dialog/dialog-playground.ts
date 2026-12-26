import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiDialog,
  FuiDialogActions,
  FuiDialogBody,
  FuiDialogContent,
  type FuiDialogOpenChange,
  FuiDialogSurface,
  FuiDialogTitle,
  FuiDialogTrigger,
  type FuiModalType,
} from '@neko3cs/ngx-fluentui-angular/dialog';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';

@Component({
  selector: 'sb-dialog-playground',
  imports: [
    FuiButton,
    FuiDialog,
    FuiDialogActions,
    FuiDialogBody,
    FuiDialogContent,
    FuiDialogSurface,
    FuiDialogTitle,
    FuiDialogTrigger,
    FuiInput,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dialog-playground.html',
})
export class DialogPlayground {
  readonly modalType = input<FuiModalType>('modal');
  readonly unmountOnClose = input(true);
  readonly cancelEscape = input(false);
  readonly paragraphs = input(3);

  protected get lines(): number[] {
    return Array.from({ length: this.paragraphs() }, (_, index) => index + 1);
  }

  protected onBeforeOpenChange(change: FuiDialogOpenChange): void {
    if (this.cancelEscape() && change.type === 'escapeKeyDown') {
      change.preventDefault();
    }
  }
}
