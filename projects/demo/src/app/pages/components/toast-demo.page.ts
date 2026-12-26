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
    const toastId = this.toast.dispatchToast('Saving…', { timeout: -1 });
    setTimeout(() => {
      this.toast.updateToast({ toastId, content: 'Saved', intent: 'success', timeout: 2000 });
    }, 1500);
  }

  protected dispatchInSubtree(): void {
    for (const text of ['First', 'Second', 'Third (queued)']) {
      this.toast.dispatchToast(text, { toasterId: 'subtree', intent: 'info' });
    }
  }
}
