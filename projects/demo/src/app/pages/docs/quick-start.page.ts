import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoLocaleService } from '../../demo-locale.service';
import { CodeBlock } from '../../shared/code-block';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock, RouterLink],
  selector: 'app-quick-start-page',
  templateUrl: './quick-start.page.html',
})
export class QuickStartPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly ngAddSnippet = 'ng add @neko3cs/ngx-fluentui-angular';
  protected readonly npmInstallSnippet =
    'npm install @neko3cs/ngx-fluentui-angular @angular/cdk @angular/aria';

  protected readonly appConfigSnippet = `// app.config.ts
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideFluentTheme, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';

export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection(), provideFluentTheme(webLightTheme)],
};`;

  protected readonly componentSnippet = `import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';

@Component({
  selector: 'app-hello',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton],
  template: \`
    <button fuiButton appearance="primary" type="button">Hello Fluent</button>
  \`,
})
export class Hello {}`;
}
