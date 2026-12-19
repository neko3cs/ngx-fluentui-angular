import { DOCUMENT } from '@angular/common';
import { CSP_NONCE, Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type PartialTheme, webDarkTheme, webLightTheme } from '@fluentui/tokens';
import { FLUENT_SUBTREE_THEME, FluentProvider } from './fluent-provider';
import { FluentThemeService } from './fluent-theme.service';
import { provideFluentTheme } from './provide-fluent-theme';
import { createThemeStyleRules, getThemeScopeId } from './theme-css-vars';

@Component({
  selector: 'fui-test-consumer',
  template: `{{ theme().colorNeutralBackground1 }}`,
})
class TestThemeConsumer {
  protected readonly theme = inject(FLUENT_SUBTREE_THEME);
}

describe('FluentProvider', () => {
  it('applies scoped style rules, cleans up old rules on theme change, and removes on destroy', async () => {
    @Component({
      imports: [FluentProvider],
      template: `
        <fui-fluent-provider [theme]="subtreeTheme()" [dir]="dir()">
          <p>Content</p>
        </fui-fluent-provider>
      `,
    })
    class HostComponent {
      readonly subtreeTheme = signal<PartialTheme>(webDarkTheme);
      readonly dir = signal<'ltr' | 'rtl' | undefined>('rtl');
    }

    TestBed.configureTestingModule({
      providers: [
        { provide: CSP_NONCE, useValue: 'scoped-nonce-456' },
        provideFluentTheme(webLightTheme),
      ],
    });

    const doc = TestBed.inject(DOCUMENT);
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const providerEl = fixture.nativeElement.querySelector('fui-fluent-provider') as HTMLElement;
    const initialScope = providerEl.getAttribute('data-fui-theme-scope');
    expect(providerEl.classList.contains('fui-fluent-provider')).toBe(true);
    expect(providerEl.getAttribute('dir')).toBe('rtl');
    expect(initialScope).toMatch(/^fui-theme-/);

    const initialStyle = doc.head.querySelector(`style[data-fui-theme-scope="${initialScope}"]`);
    expect(initialStyle?.getAttribute('nonce')).toBe('scoped-nonce-456');
    expect(initialStyle?.textContent).toContain(
      `--colorNeutralBackground1:${webDarkTheme.colorNeutralBackground1};`,
    );

    fixture.componentInstance.subtreeTheme.set({ colorNeutralBackground1: '#abcdef' });
    fixture.componentInstance.dir.set('ltr');
    await fixture.whenStable();

    const updatedScope = providerEl.getAttribute('data-fui-theme-scope');
    expect(providerEl.getAttribute('dir')).toBe('ltr');
    expect(updatedScope).not.toBe(initialScope);
    expect(doc.head.querySelector(`style[data-fui-theme-scope="${initialScope}"]`)).toBeNull();

    const updatedStyle = doc.head.querySelector(`style[data-fui-theme-scope="${updatedScope}"]`);
    expect(updatedStyle?.textContent).toBe(
      `[data-fui-theme-scope="${updatedScope}"]{--colorNeutralBackground1:#abcdef;}`,
    );

    fixture.destroy();
    expect(doc.head.querySelector(`style[data-fui-theme-scope="${updatedScope}"]`)).toBeNull();
  });

  it('reference-counts shared scoped styles across multiple providers', async () => {
    @Component({
      imports: [FluentProvider],
      template: `
        @if (showFirst()) {
          <fui-fluent-provider [theme]="sharedTheme">First</fui-fluent-provider>
        }
        @if (showSecond()) {
          <fui-fluent-provider [theme]="sharedTheme">Second</fui-fluent-provider>
        }
      `,
    })
    class SharedHostComponent {
      readonly sharedTheme: PartialTheme = { colorBrandBackground: '#224466' };
      readonly showFirst = signal(true);
      readonly showSecond = signal(true);
    }

    TestBed.configureTestingModule({
      providers: [provideFluentTheme(webLightTheme)],
    });

    const doc = TestBed.inject(DOCUMENT);
    const fixture = TestBed.createComponent(SharedHostComponent);
    await fixture.whenStable();

    const scopeId = getThemeScopeId(fixture.componentInstance.sharedTheme);
    expect(doc.head.querySelectorAll(`style[data-fui-theme-scope="${scopeId}"]`).length).toBe(1);

    fixture.componentInstance.showFirst.set(false);
    await fixture.whenStable();
    expect(doc.head.querySelectorAll(`style[data-fui-theme-scope="${scopeId}"]`).length).toBe(1);

    fixture.componentInstance.showSecond.set(false);
    await fixture.whenStable();
    expect(doc.head.querySelectorAll(`style[data-fui-theme-scope="${scopeId}"]`).length).toBe(0);
  });

  it('adopts an existing SSR-rendered scoped style without duplicating and releases it on destroy', async () => {
    const theme: PartialTheme = { colorBrandBackground: '#335577' };
    const scopeId = getThemeScopeId(theme)!;

    const initialDoc = TestBed.inject(DOCUMENT);
    const ssrStyle = initialDoc.createElement('style');
    ssrStyle.setAttribute('data-fui-theme-scope', scopeId);
    ssrStyle.textContent = createThemeStyleRules(theme, `[data-fui-theme-scope="${scopeId}"]`);
    initialDoc.head.appendChild(ssrStyle);

    try {
      TestBed.resetTestingModule();

      @Component({
        imports: [FluentProvider],
        template: `<fui-fluent-provider [theme]="theme">SSR</fui-fluent-provider>`,
      })
      class SsrHostComponent {
        readonly theme = theme;
      }

      TestBed.configureTestingModule({
        providers: [provideFluentTheme(webLightTheme)],
      });

      const doc = TestBed.inject(DOCUMENT);
      const fixture = TestBed.createComponent(SsrHostComponent);
      await fixture.whenStable();

      expect(doc.head.querySelectorAll(`style[data-fui-theme-scope="${scopeId}"]`).length).toBe(1);

      fixture.destroy();
      expect(doc.head.querySelectorAll(`style[data-fui-theme-scope="${scopeId}"]`).length).toBe(0);
    } finally {
      ssrStyle.remove();
    }
  });

  it('supports attribute selector [fuiFluentProvider], nested overrides, and undefined preservation', async () => {
    @Component({
      imports: [FluentProvider, TestThemeConsumer],
      template: `
        <div fuiFluentProvider [theme]="outerTheme" class="outer">
          <fui-fluent-provider [theme]="innerOverride" class="inner">
            <fui-test-consumer />
          </fui-fluent-provider>
        </div>
      `,
    })
    class NestedHostComponent {
      readonly outerTheme: PartialTheme = webDarkTheme;
      readonly innerOverride: PartialTheme = {
        colorBrandBackground: '#ff00aa',
        colorNeutralBackground1: undefined,
      };
    }

    TestBed.configureTestingModule({
      providers: [provideFluentTheme(webLightTheme)],
    });

    const doc = TestBed.inject(DOCUMENT);
    const fixture = TestBed.createComponent(NestedHostComponent);
    await fixture.whenStable();

    const outerEl = fixture.nativeElement.querySelector('.outer') as HTMLElement;
    const innerEl = fixture.nativeElement.querySelector('.inner') as HTMLElement;
    const consumerEl = fixture.nativeElement.querySelector('fui-test-consumer') as HTMLElement;

    const outerScope = outerEl.getAttribute('data-fui-theme-scope');
    const innerScope = innerEl.getAttribute('data-fui-theme-scope');

    expect(outerEl.classList.contains('fui-fluent-provider')).toBe(true);
    expect(outerScope).toMatch(/^fui-theme-/);
    expect(innerScope).toMatch(/^fui-theme-/);
    expect(outerScope).not.toBe(innerScope);

    expect(
      doc.head.querySelector(`style[data-fui-theme-scope="${outerScope}"]`)?.textContent,
    ).toContain(`--colorNeutralBackground1:${webDarkTheme.colorNeutralBackground1};`);
    expect(
      doc.head.querySelector(`style[data-fui-theme-scope="${innerScope}"]`)?.textContent,
    ).toContain('--colorBrandBackground:#ff00aa;');
    expect(consumerEl.textContent?.trim()).toBe(webDarkTheme.colorNeutralBackground1);
  });

  it('inherits root theme when theme input is omitted and when FLUENT_SUBTREE_THEME is injected outside FluentProvider', async () => {
    @Component({
      imports: [FluentProvider, TestThemeConsumer],
      template: `
        <div class="outside"><fui-test-consumer /></div>
        <fui-fluent-provider class="passthru"><fui-test-consumer /></fui-fluent-provider>
      `,
    })
    class FallbackHostComponent {}

    TestBed.configureTestingModule({
      providers: [provideFluentTheme(webLightTheme)],
    });

    const themeService = TestBed.inject(FluentThemeService);
    const fixture = TestBed.createComponent(FallbackHostComponent);
    await fixture.whenStable();

    const passthru = fixture.nativeElement.querySelector('.passthru') as HTMLElement;
    expect(passthru.getAttribute('data-fui-theme-scope')).toBeNull();
    expect(fixture.nativeElement.querySelector('.outside')?.textContent?.trim()).toBe(
      webLightTheme.colorNeutralBackground1,
    );
    expect(passthru.textContent?.trim()).toBe(webLightTheme.colorNeutralBackground1);

    themeService.setTheme(webDarkTheme);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.outside')?.textContent?.trim()).toBe(
      webDarkTheme.colorNeutralBackground1,
    );
    expect(passthru.textContent?.trim()).toBe(webDarkTheme.colorNeutralBackground1);
  });

  it('does not recreate the scoped style element when given a new object with identical tokens', async () => {
    @Component({
      imports: [FluentProvider],
      template: `<fui-fluent-provider [theme]="theme()">Same</fui-fluent-provider>`,
    })
    class SameValueHostComponent {
      readonly theme = signal<PartialTheme>({ colorBrandBackground: '#446688' });
    }

    TestBed.configureTestingModule({
      providers: [provideFluentTheme(webLightTheme)],
    });

    const doc = TestBed.inject(DOCUMENT);
    const fixture = TestBed.createComponent(SameValueHostComponent);
    await fixture.whenStable();

    const scopeId = getThemeScopeId(fixture.componentInstance.theme());
    const initialEl = doc.head.querySelector(`style[data-fui-theme-scope="${scopeId}"]`);
    expect(initialEl).not.toBeNull();

    fixture.componentInstance.theme.set({ colorBrandBackground: '#446688' });
    await fixture.whenStable();

    const afterEl = doc.head.querySelector(`style[data-fui-theme-scope="${scopeId}"]`);
    expect(afterEl).toBe(initialEl);
  });

  it('preserves an adopted SSR scoped style if another element in the document still uses the scope', async () => {
    const theme: PartialTheme = { colorBrandBackground: '#557799' };
    const scopeId = getThemeScopeId(theme)!;

    const initialDoc = TestBed.inject(DOCUMENT);
    const ssrStyle = initialDoc.createElement('style');
    ssrStyle.setAttribute('data-fui-theme-scope', scopeId);
    ssrStyle.textContent = createThemeStyleRules(theme, `[data-fui-theme-scope="${scopeId}"]`);
    initialDoc.head.appendChild(ssrStyle);

    const externalHost = initialDoc.createElement('div');
    externalHost.setAttribute('data-fui-theme-scope', scopeId);
    initialDoc.body.appendChild(externalHost);

    try {
      TestBed.resetTestingModule();

      @Component({
        imports: [FluentProvider],
        template: `<fui-fluent-provider [theme]="theme">SSR</fui-fluent-provider>`,
      })
      class AdoptedHostComponent {
        readonly theme = theme;
      }

      TestBed.configureTestingModule({
        providers: [provideFluentTheme(webLightTheme)],
      });

      const doc = TestBed.inject(DOCUMENT);
      const fixture = TestBed.createComponent(AdoptedHostComponent);
      await fixture.whenStable();

      fixture.destroy();
      expect(doc.head.querySelector(`style[data-fui-theme-scope="${scopeId}"]`)).not.toBeNull();
    } finally {
      externalHost.remove();
      ssrStyle.remove();
    }
  });
});
