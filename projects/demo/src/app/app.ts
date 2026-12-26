import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FUI_VERSION } from '@neko3cs/ngx-fluentui-angular/core';
import { FluentProvider } from '@neko3cs/ngx-fluentui-angular/theme';
import { DemoLocaleService } from './demo-locale.service';
import { DemoThemeService } from './demo-theme.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FluentProvider],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly demoTheme = inject(DemoThemeService);
  protected readonly title = '@neko3cs/ngx-fluentui-angular';
  protected readonly version = FUI_VERSION;
  protected readonly githubUrl = 'https://github.com/neko3cs/ngx-fluentui-angular';
}
