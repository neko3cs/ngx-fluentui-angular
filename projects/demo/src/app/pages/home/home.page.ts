import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiCheckbox } from '@neko3cs/ngx-fluentui-angular/checkbox';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';
import { FluentProvider } from '@neko3cs/ngx-fluentui-angular/theme';
import { DemoThemeService } from '../../demo-theme.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FluentProvider, FuiButton, FuiInput, FuiCheckbox],
  selector: 'app-home-page',
  template: `
    <section class="demo-section demo-hero" aria-label="Hero">
      <h1>Fluent 2 UI components, built natively for Angular</h1>
      <p class="demo-lead">
        <code>&#64;neko3cs/ngx-fluentui-angular</code> is an Angular-native, Light DOM component
        library that tracks the look, accessibility and enterprise coverage of Fluent 2 (<code
          >&#64;fluentui/react-components</code
        >
        v9), built on Signals and Signal Forms.
      </p>
      <div class="demo-row">
        <a fuiButton appearance="primary" routerLink="/components">Explore Components</a>
        <a
          fuiButton
          href="https://github.com/neko3cs/ngx-fluentui-angular"
          target="_blank"
          rel="noopener noreferrer"
          >GitHub</a
        >
      </div>
    </section>

    <section class="demo-section" aria-label="Highlights">
      <h2>Highlights</h2>
      <div class="demo-grid">
        <article class="demo-card">
          <h3>Angular Native Light DOM</h3>
          <p>
            Standalone components, Signals and zoneless change detection. No Shadow DOM wrappers.
          </p>
        </article>
        <article class="demo-card">
          <h3>Fluent 2 Tokens</h3>
          <p>
            Official <code>&#64;fluentui/tokens</code> themes applied as CSS custom properties,
            including dark and high contrast.
          </p>
        </article>
        <article class="demo-card">
          <h3>Signal Forms First</h3>
          <p>
            Inputs implement <code>FormValueControl</code> and <code>FormCheckboxControl</code> for
            type-safe forms.
          </p>
        </article>
        <article class="demo-card">
          <h3>Accessibility</h3>
          <p>ARIA associations, keyboard support and Fluent 2 focus behavior out of the box.</p>
        </article>
      </div>
    </section>

    <section class="demo-section" aria-label="Quick Start">
      <h2>Quick Start</h2>
      <pre
        class="demo-code"
      ><code>npm install &#64;neko3cs/ngx-fluentui-angular &#64;fluentui/tokens &#64;angular/aria &#64;angular/cdk</code></pre>
      <pre class="demo-code"><code>{{ configSnippet }}</code></pre>
      <pre class="demo-code"><code>{{ componentSnippet }}</code></pre>
    </section>

    <section class="demo-section" aria-label="Live Theme and Subtree Preview">
      <h2>Live Theme &amp; Subtree Preview</h2>
      <p>
        Switch the global theme from the header. The nested provider below overrides its subtree
        with the inverted theme.
      </p>
      <div class="demo-card" aria-label="Global theme preview">
        <h3>Global theme: {{ demoTheme.key() }}</h3>
        <div class="demo-row">
          <button fuiButton type="button" appearance="primary" (click)="count.set(count() + 1)">
            Clicked {{ count() }}
          </button>
          <button fuiButton type="button">Secondary</button>
          <fui-input placeholder="Type here" aria-label="Preview input" />
          <fui-checkbox label="Check me" />
        </div>
      </div>
      <div class="demo-grid">
        <fui-fluent-provider class="demo-nested" [theme]="demoTheme.invertedTheme()">
          <h3>Nested FluentProvider ({{ demoTheme.invertedLabel() }})</h3>
          <div class="demo-row">
            <button fuiButton type="button" appearance="primary">Primary</button>
            <fui-input placeholder="Nested input" aria-label="Nested input" />
          </div>
        </fui-fluent-provider>
        <fui-fluent-provider class="demo-nested" dir="rtl">
          <h3>dir="rtl" subtree</h3>
          <div class="demo-row">
            <button fuiButton type="button" appearance="primary">Primary</button>
            <fui-input placeholder="Nested input" aria-label="RTL input" />
            <fui-checkbox label="RTL checkbox" />
          </div>
        </fui-fluent-provider>
      </div>
    </section>

    <section class="demo-section" aria-label="Unofficial Project Notice">
      <h2>Unofficial Project Notice</h2>
      <p>
        This is an unofficial community project and is not affiliated with, endorsed by, or
        sponsored by Microsoft or Google.
      </p>
    </section>
  `,
})
export class HomePage {
  protected readonly demoTheme = inject(DemoThemeService);
  protected readonly count = signal(0);

  protected readonly configSnippet = `import { webLightTheme } from '@fluentui/tokens';
import { provideFluentTheme } from '@neko3cs/ngx-fluentui-angular/theme';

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
