import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  FuiInfoButton,
  FuiInfoContent,
  FuiInfoLabel,
} from '@neko3cs/ngx-fluentui-angular/infolabel';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';
import { FuiLink } from '@neko3cs/ngx-fluentui-angular/link';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiInfoButton, FuiInfoContent, FuiInfoLabel, FuiInput, FuiLink],
  selector: 'app-infolabel-demo-page',
  templateUrl: './infolabel-demo.page.html',
})
export class InfoLabelDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly controlledOpen = signal(false);
}
