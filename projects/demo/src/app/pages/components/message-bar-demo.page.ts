import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiButton, FuiButtonIcon } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiLink } from '@neko3cs/ngx-fluentui-angular/link';
import {
  FuiMessageBar,
  FuiMessageBarActions,
  FuiMessageBarBody,
  FuiMessageBarContainerAction,
  FuiMessageBarGroup,
  type FuiMessageBarIntent,
  FuiMessageBarTitle,
} from '@neko3cs/ngx-fluentui-angular/message-bar';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuiButton,
    FuiButtonIcon,
    FuiLink,
    FuiMessageBar,
    FuiMessageBarActions,
    FuiMessageBarBody,
    FuiMessageBarContainerAction,
    FuiMessageBarGroup,
    FuiMessageBarTitle,
  ],
  selector: 'app-message-bar-demo-page',
  templateUrl: './message-bar-demo.page.html',
})
export class MessageBarDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly dismissPath =
    'M4.09 4.22l.06-.07a.5.5 0 0 1 .63-.06l.07.06L10 9.29l5.15-5.14a.5.5 0 0 1 .63-.06l.07.06c.18.17.2.44.06.63l-.06.07L10.71 10l5.14 5.15c.18.17.2.44.06.63l-.06.07a.5.5 0 0 1-.63.06l-.07-.06L10 10.71l-5.15 5.14a.5.5 0 0 1-.63.06l-.07-.06a.5.5 0 0 1-.06-.63l.06-.07L9.29 10 4.15 4.85a.5.5 0 0 1-.06-.63Z';
  protected readonly intents: readonly FuiMessageBarIntent[] = [
    'info',
    'success',
    'warning',
    'error',
  ];
  protected readonly visible = signal(this.intents);

  protected dismiss(intent: FuiMessageBarIntent): void {
    this.visible.update((intents) => intents.filter((item) => item !== intent));
  }
}
