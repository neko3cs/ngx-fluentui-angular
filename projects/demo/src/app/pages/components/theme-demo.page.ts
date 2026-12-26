import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FluentOverlayTheme, FluentProvider } from '@neko3cs/ngx-fluentui-angular/theme';
import { DemoLocaleService } from '../../demo-locale.service';
import { DemoThemeService } from '../../demo-theme.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CdkOverlayOrigin, CdkConnectedOverlay, FluentOverlayTheme, FluentProvider, FuiButton],
  selector: 'app-theme-demo-page',
  templateUrl: './theme-demo.page.html',
})
export class ThemeDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly demoTheme = inject(DemoThemeService);
  protected readonly overlayOpen = signal(false);
}
