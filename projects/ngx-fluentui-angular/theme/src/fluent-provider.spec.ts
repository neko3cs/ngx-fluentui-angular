import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type PartialTheme, webDarkTheme, webLightTheme } from '@fluentui/tokens';
import { FLUENT_SUBTREE_THEME, FluentProvider } from './fluent-provider';
import { provideFluentTheme } from './provide-fluent-theme';

@Component({
  selector: 'fui-test-consumer',
  template: `{{ theme().colorNeutralBackground1 }}`,
})
class TestThemeConsumer {
  protected readonly theme = inject(FLUENT_SUBTREE_THEME);
}

describe('FluentProvider', () => {
  it('applies subtree theme CSS variables via scoped style rules and updates reactively in Zoneless mode', async () => {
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
      providers: [provideFluentTheme(webLightTheme)],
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
    expect(initialStyle?.textContent).toContain(
      `--colorNeutralBackground1:${webDarkTheme.colorNeutralBackground1};`,
    );

    fixture.componentInstance.subtreeTheme.set({ colorNeutralBackground1: '#abcdef' });
    fixture.componentInstance.dir.set('ltr');
    await fixture.whenStable();

    const updatedScope = providerEl.getAttribute('data-fui-theme-scope');
    expect(providerEl.getAttribute('dir')).toBe('ltr');
    expect(updatedScope).not.toBe(initialScope);

    const updatedStyle = doc.head.querySelector(`style[data-fui-theme-scope="${updatedScope}"]`);
    expect(updatedStyle?.textContent).toBe(
      `[data-fui-theme-scope="${updatedScope}"]{--colorNeutralBackground1:#abcdef;}`,
    );
  });

  it('supports attribute selector [fuiFluentProvider] and nested theme overrides', async () => {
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
      readonly innerOverride: PartialTheme = { colorBrandBackground: '#ff00aa' };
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
});
