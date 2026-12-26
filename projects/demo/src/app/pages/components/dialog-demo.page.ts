import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiCheckbox } from '@neko3cs/ngx-fluentui-angular/checkbox';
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
import { FuiDropdown, FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';
import { FluentProvider, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FluentProvider,
    FuiButton,
    FuiCheckbox,
    FuiDialog,
    FuiDialogActions,
    FuiDialogBody,
    FuiDialogContent,
    FuiDialogSurface,
    FuiDialogTitle,
    FuiDialogTrigger,
    FuiDropdown,
    FuiField,
    FuiInput,
    FuiOption,
  ],
  selector: 'app-dialog-demo-page',
  templateUrl: './dialog-demo.page.html',
})
export class DialogDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly darkTheme = webDarkTheme;
  protected readonly types: readonly FuiModalType[] = ['modal', 'alert', 'non-modal'];
  protected readonly lines = Array.from({ length: 40 }, (_, i) => i + 1);
  protected readonly formOpen = signal(false);
  protected readonly canClose = signal(false);

  protected confirmClose(change: FuiDialogOpenChange): void {
    if (!change.open && !this.canClose()) {
      change.preventDefault();
    }
  }
}
