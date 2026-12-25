import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FuiAvatar } from '@neko3cs/ngx-fluentui-angular/avatar';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiCard,
  FuiCardFooter,
  FuiCardHeader,
  FuiCardHeaderDescription,
  FuiCardHeaderImage,
  FuiCardPreview,
} from '@neko3cs/ngx-fluentui-angular/card';
import { FuiImage } from '@neko3cs/ngx-fluentui-angular/image';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuiAvatar,
    FuiButton,
    FuiCard,
    FuiCardFooter,
    FuiCardHeader,
    FuiCardHeaderDescription,
    FuiCardHeaderImage,
    FuiCardPreview,
    FuiImage,
  ],
  selector: 'app-card-demo-page',
  templateUrl: './card-demo.page.html',
})
export class CardDemoPage {
  protected readonly clicks = signal(0);
  protected readonly selected = signal(false);
}
