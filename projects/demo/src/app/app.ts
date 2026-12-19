import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {
  type PartialTheme,
  type Theme,
  teamsLightTheme,
  webDarkTheme,
  webLightTheme,
} from '@fluentui/tokens';
import { FUI_VERSION } from '@neko3cs/ngx-fluentui-angular/core';
import { FluentProvider, FluentThemeService } from '@neko3cs/ngx-fluentui-angular/theme';

type DemoThemeKey = 'webLight' | 'webDark' | 'teamsLight' | 'custom';

const CUSTOM_BRAND_THEME: Theme = {
  ...webLightTheme,
  colorBrandBackground: '#6b2fa0',
  colorBrandForeground1: '#6b2fa0',
  colorNeutralBackground2: '#f6f0fb',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, FluentProvider],
  selector: 'app-root',
  styles: `
    .demo-shell {
      min-height: 100vh;
      padding: var(--spacingVerticalXXL) var(--spacingHorizontalXXL);
      box-sizing: border-box;
    }

    .demo-header {
      margin-bottom: var(--spacingVerticalXL);
    }

    .demo-title {
      margin: 0 0 var(--spacingVerticalXS);
      font-size: var(--fontSizeHero700);
      line-height: var(--lineHeightHero700);
      font-weight: var(--fontWeightSemibold);
    }

    .demo-meta {
      margin: 0;
      color: var(--colorNeutralForeground3);
    }

    .demo-controls {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacingHorizontalS);
      margin-bottom: var(--spacingVerticalXL);
    }

    .demo-btn {
      padding: var(--spacingVerticalS) var(--spacingHorizontalM);
      border-radius: var(--borderRadiusMedium);
      border: 1px solid var(--colorNeutralStroke1);
      background: var(--colorNeutralBackground1);
      color: var(--colorNeutralForeground1);
      font: inherit;
      cursor: pointer;
    }

    .demo-btn[aria-pressed='true'] {
      background: var(--colorBrandBackground);
      border-color: var(--colorBrandBackground);
      color: var(--colorNeutralForegroundOnBrand);
    }

    .demo-card {
      padding: var(--spacingVerticalL) var(--spacingHorizontalL);
      border-radius: var(--borderRadiusLarge);
      border: 1px solid var(--colorNeutralStroke2);
      background: var(--colorNeutralBackground2);
      margin-bottom: var(--spacingVerticalL);
    }

    .demo-swatch {
      display: inline-block;
      padding: var(--spacingVerticalXS) var(--spacingHorizontalS);
      border-radius: var(--borderRadiusSmall);
      background: var(--colorBrandBackground);
      color: var(--colorNeutralForegroundOnBrand);
      font-size: var(--fontSizeBase200);
    }

    .demo-nested {
      padding: var(--spacingVerticalL) var(--spacingHorizontalL);
      border-radius: var(--borderRadiusLarge);
      border: 1px solid var(--colorNeutralStroke1);
    }
  `,
  template: `
    <fui-fluent-provider class="demo-shell">
      <header class="demo-header">
        <h1 class="demo-title">{{ title() }}</h1>
        <p class="demo-meta">Version: {{ version }} · Active theme: {{ activeThemeKey() }}</p>
      </header>

      <section class="demo-controls" aria-label="Theme selector">
        <button
          type="button"
          class="demo-btn"
          [attr.aria-pressed]="activeThemeKey() === 'webLight'"
          (click)="selectTheme('webLight')"
        >
          Web Light
        </button>
        <button
          type="button"
          class="demo-btn"
          [attr.aria-pressed]="activeThemeKey() === 'webDark'"
          (click)="selectTheme('webDark')"
        >
          Web Dark
        </button>
        <button
          type="button"
          class="demo-btn"
          [attr.aria-pressed]="activeThemeKey() === 'teamsLight'"
          (click)="selectTheme('teamsLight')"
        >
          Teams Light
        </button>
        <button
          type="button"
          class="demo-btn"
          [attr.aria-pressed]="activeThemeKey() === 'custom'"
          (click)="selectTheme('custom')"
        >
          Custom Brand
        </button>
      </section>

      <section class="demo-card">
        <h2>Root Theme Surface</h2>
        <p>
          Uses <code>provideFluentTheme()</code> + <code>FluentThemeService</code> CSS variables.
        </p>
        <span class="demo-swatch">colorBrandBackground</span>
      </section>

      <fui-fluent-provider class="demo-nested" [theme]="nestedTheme()">
        <h2>Nested FluentProvider ({{ nestedThemeLabel() }})</h2>
        <p>Overrides the parent theme for this DOM subtree only.</p>
        <span class="demo-swatch">Nested colorBrandBackground</span>
      </fui-fluent-provider>

      <router-outlet />
    </fui-fluent-provider>
  `,
})
export class App {
  private readonly themeService = inject(FluentThemeService);

  protected readonly title = signal('@neko3cs/ngx-fluentui-angular');
  protected readonly version = FUI_VERSION;
  protected readonly activeThemeKey = signal<DemoThemeKey>('webLight');

  protected readonly nestedTheme = computed<PartialTheme>(() =>
    this.activeThemeKey() === 'webDark' ? webLightTheme : webDarkTheme,
  );
  protected readonly nestedThemeLabel = computed(() =>
    this.activeThemeKey() === 'webDark' ? 'Web Light' : 'Web Dark',
  );

  protected selectTheme(key: DemoThemeKey): void {
    this.activeThemeKey.set(key);

    switch (key) {
      case 'webLight':
        this.themeService.setTheme(webLightTheme);
        break;
      case 'webDark':
        this.themeService.setTheme(webDarkTheme);
        break;
      case 'teamsLight':
        this.themeService.setTheme(teamsLightTheme);
        break;
      case 'custom':
        this.themeService.setTheme(CUSTOM_BRAND_THEME);
        break;
    }
  }
}
