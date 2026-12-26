import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiAvatar } from '@neko3cs/ngx-fluentui-angular/avatar';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiCard,
  FuiCardFloatingAction,
  type FuiCardFocusMode,
  FuiCardFooter,
  FuiCardHeader,
  FuiCardHeaderDescription,
  FuiCardHeaderImage,
  FuiCardPreview,
} from '@neko3cs/ngx-fluentui-angular/card';
import { FuiCheckbox } from '@neko3cs/ngx-fluentui-angular/checkbox';
import { FuiImage } from '@neko3cs/ngx-fluentui-angular/image';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuiAvatar,
    FuiButton,
    FuiCard,
    FuiCardFloatingAction,
    FuiCardFooter,
    FuiCardHeader,
    FuiCardHeaderDescription,
    FuiCardHeaderImage,
    FuiCardPreview,
    FuiCheckbox,
    FuiImage,
  ],
  selector: 'app-card-demo-page',
  templateUrl: './card-demo.page.html',
})
export class CardDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly clicks = signal(0);
  protected readonly selected = signal(false);
  protected readonly floatingSelected = signal(false);
  protected readonly focusModes: readonly FuiCardFocusMode[] = [
    'off',
    'no-tab',
    'tab-exit',
    'tab-only',
  ];
}
