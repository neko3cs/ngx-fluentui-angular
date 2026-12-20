import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiDropdown, FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';
import { FluentProvider } from '@neko3cs/ngx-fluentui-angular/theme';
import { DemoThemeService } from '../../demo-theme.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FluentProvider, FuiButton, FuiDropdown, FuiOption],
  selector: 'app-theme-demo-page',
  template: `
    <h1 class="demo-page-title">Theme</h1>
    <p class="demo-lead">
      <code>provideFluentTheme()</code>, <code>FluentThemeService</code> and
      <code>&lt;fui-fluent-provider&gt;</code> apply Fluent 2 tokens as CSS custom properties.
    </p>

    <section class="demo-card" aria-label="Global theme">
      <h2>Global theme</h2>
      <p>
        Use the Light / Dark / High Contrast switch in the header, or the buttons below. Current:
        <strong>{{ demoTheme.key() }}</strong>
      </p>
      <div class="demo-row">
        @for (t of demoTheme.themes; track t.key) {
          <button
            fuiButton
            type="button"
            [appearance]="demoTheme.key() === t.key ? 'primary' : 'secondary'"
            (click)="demoTheme.select(t.key)"
          >
            {{ t.label }}
          </button>
        }
      </div>
      <span class="demo-swatch">colorBrandBackground</span>
    </section>

    <section class="demo-card" aria-label="Nested FluentProvider">
      <h2>Nested FluentProvider</h2>
      <p>
        Overrides the parent theme for its DOM subtree only. Direction can be set via
        <code>dir</code>.
      </p>
      <div class="demo-grid">
        <fui-fluent-provider class="demo-nested" [theme]="demoTheme.invertedTheme()">
          <h3>Inverted ({{ demoTheme.invertedLabel() }})</h3>
          <div class="demo-row">
            <button fuiButton type="button" appearance="primary">Nested Primary</button>
            <button fuiButton type="button">Nested Secondary</button>
          </div>
        </fui-fluent-provider>
        <fui-fluent-provider class="demo-nested" dir="rtl">
          <h3>dir="rtl"</h3>
          <div class="demo-row">
            <button fuiButton type="button" appearance="primary">Primary</button>
            <button fuiButton type="button">Secondary</button>
          </div>
        </fui-fluent-provider>
      </div>
    </section>

    <section class="demo-card" aria-label="Overlay theme">
      <h2><code>FLUENT_THEME_SCOPE</code> / <code>fuiOverlayTheme</code></h2>
      <p>
        <code>FLUENT_THEME_SCOPE</code> exposes the subtree's theme scope id. The
        <code>[fuiOverlayTheme]</code> directive (on <code>cdkConnectedOverlay</code> templates)
        propagates it, together with the text direction, to CDK overlays that render outside the
        provider. Open the dropdown inside this inverted subtree:
      </p>
      <fui-fluent-provider class="demo-nested" [theme]="demoTheme.invertedTheme()">
        <fui-dropdown placeholder="Open me" aria-label="Overlay theme demo">
          <fui-option value="a">Option A</fui-option>
          <fui-option value="b">Option B</fui-option>
        </fui-dropdown>
      </fui-fluent-provider>
    </section>
  `,
})
export class ThemeDemoPage {
  protected readonly demoTheme = inject(DemoThemeService);
}
