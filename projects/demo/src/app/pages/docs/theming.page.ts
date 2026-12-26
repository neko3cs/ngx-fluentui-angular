import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoLocaleService } from '../../demo-locale.service';
import { CodeBlock } from '../../shared/code-block';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock, RouterLink],
  selector: 'app-theming-page',
  templateUrl: './theming.page.html',
})
export class ThemingPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly switchThemeSnippet = `import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FluentThemeService,
  webDarkTheme,
  webLightTheme,
} from '@neko3cs/ngx-fluentui-angular/theme';

@Component({
  selector: 'app-theme-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton],
  template: \`
    <button fuiButton type="button" (click)="useLight()">Light</button>
    <button fuiButton type="button" (click)="useDark()">Dark</button>
  \`,
})
export class ThemeToggle {
  private readonly themeService = inject(FluentThemeService);

  useLight(): void {
    this.themeService.setTheme(webLightTheme);
  }

  useDark(): void {
    this.themeService.setTheme(webDarkTheme);
  }
}`;

  protected readonly subtreeSnippet = `<fui-fluent-provider [theme]="darkTheme" dir="rtl">
  <button fuiButton appearance="primary" type="button">Scoped Dark RTL</button>
</fui-fluent-provider>`;

  protected readonly overlaySnippet = `<ng-template
  cdkConnectedOverlay
  fuiOverlayTheme
  [cdkConnectedOverlayOrigin]="origin"
  [cdkConnectedOverlayOpen]="open()"
>
  <div>Themed overlay content</div>
</ng-template>`;

  protected readonly tokensCssSnippet = `.panel {
  background-color: var(--colorNeutralBackground2);
  color: var(--colorNeutralForeground1);
  border: 1px solid var(--colorNeutralStroke1);
  border-radius: var(--borderRadiusMedium);
  padding: var(--spacingVerticalM) var(--spacingHorizontalL);
}`;

  protected readonly customBrandSnippet = `import { type BrandVariants, createLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';

const myBrand: BrandVariants = {
  10: '#020305', 20: '#111723', 30: '#16263d', 40: '#193253',
  50: '#1b3f6a', 60: '#1b4c82', 70: '#18599b', 80: '#1267b4',
  90: '#3174c2', 100: '#4f82c8', 110: '#6790cf', 120: '#7d9ed5',
  130: '#92acdc', 140: '#a6bae2', 150: '#bac9e9', 160: '#cdd8ef',
};

export const myLightTheme = createLightTheme(myBrand);`;
}
