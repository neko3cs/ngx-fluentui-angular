import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiCheckbox } from '@neko3cs/ngx-fluentui-angular/checkbox';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';
import { FluentProvider } from '@neko3cs/ngx-fluentui-angular/theme';
import { DemoLocaleService } from '../../demo-locale.service';
import { DemoThemeService } from '../../demo-theme.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FluentProvider, FuiButton, FuiInput, FuiCheckbox],
  selector: 'app-home-page',
  templateUrl: './home.page.html',
})
export class HomePage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly demoTheme = inject(DemoThemeService);
  protected readonly count = signal(0);

  protected readonly configSnippet = `import { provideFluentTheme, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';

export const appConfig: ApplicationConfig = {
  providers: [provideFluentTheme(webLightTheme)],
};`;

  protected readonly componentSnippet = `import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';

@Component({
  imports: [FuiButton],
  template: \`<button fuiButton appearance="primary">Hello Fluent</button>\`,
})
export class Hello {}`;
}
