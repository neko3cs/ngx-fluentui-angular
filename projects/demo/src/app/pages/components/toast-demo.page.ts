import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiLink } from '@neko3cs/ngx-fluentui-angular/link';
import { FluentProvider, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { DemoLocaleService } from '../../demo-locale.service';
import {
  FuiToast,
  FuiToastBody,
  FuiToastBodySubtitle,
  FuiToastFooter,
  type FuiToastIntent,
  type FuiToastPosition,
  FuiToastService,
  FuiToastTitle,
  FuiToastTitleAction,
  FuiToastTrigger,
  FuiToaster,
} from '@neko3cs/ngx-fluentui-angular/toast';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FluentProvider,
    FuiButton,
    FuiLink,
    FuiToast,
    FuiToastBody,
    FuiToastBodySubtitle,
    FuiToastFooter,
    FuiToastTitle,
    FuiToastTitleAction,
    FuiToastTrigger,
    FuiToaster,
  ],
  selector: 'app-toast-demo-page',
  templateUrl: './toast-demo.page.html',
})
export class ToastDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly toast = inject(FuiToastService);
  protected readonly darkTheme = webDarkTheme;
  protected readonly intents: readonly FuiToastIntent[] = ['info', 'success', 'warning', 'error'];
  protected readonly positions: readonly FuiToastPosition[] = [
    'top-start',
    'top',
    'top-end',
    'bottom-start',
    'bottom',
    'bottom-end',
  ];

  protected save(): void {
    const toastId = this.toast.dispatchToast(this.demoLocale.t('Saving…', '保存中…'), {
      timeout: -1,
    });
    setTimeout(() => {
      this.toast.updateToast({
        toastId,
        content: this.demoLocale.t('Saved', '保存しました'),
        intent: 'success',
        timeout: 2000,
      });
    }, 1500);
  }

  protected dispatchInSubtree(): void {
    const items = this.demoLocale.isJa()
      ? ['1 件目', '2 件目', '3 件目（待機中）']
      : ['First', 'Second', 'Third (queued)'];
    for (const text of items) {
      this.toast.dispatchToast(text, { toasterId: 'subtree', intent: 'info' });
    }
  }
}
