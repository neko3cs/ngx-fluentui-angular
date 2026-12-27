import { DOCUMENT } from '@angular/common';
import { CSP_NONCE } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { webDarkTheme, webLightTheme } from '@fluentui/tokens';
import { FluentThemeService } from './fluent-theme.service';
import { provideFluentTheme } from './provide-fluent-theme';

describe('FluentThemeService & provideFluentTheme', () => {
  it('provideFluentTheme 経由で初期テーマの CSS 変数を DOCUMENT に適用する', () => {
    TestBed.configureTestingModule({
      providers: [provideFluentTheme(webLightTheme)],
    });

    const doc = TestBed.inject(DOCUMENT);
    const styleEl = doc.head.querySelector('style[data-fui-theme="root"]');

    expect(styleEl).not.toBeNull();
    expect(styleEl?.textContent).toContain(
      `--colorNeutralBackground1:${webLightTheme.colorNeutralBackground1};`,
    );
  });

  it('CSP_NONCE 設定時は注入されるルート style 要素に nonce を付与する', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: CSP_NONCE, useValue: 'test-nonce-123' },
        provideFluentTheme(webLightTheme),
      ],
    });

    const doc = TestBed.inject(DOCUMENT);
    const styleEl = doc.head.querySelector('style[data-fui-theme="root"]');

    expect(styleEl?.getAttribute('nonce')).toBe('test-nonce-123');
  });

  it('webLightTheme・webDarkTheme・パッチ済みカスタムテーマ間を動的に切り替えられる', () => {
    TestBed.configureTestingModule({
      providers: [provideFluentTheme(webLightTheme)],
    });

    const service = TestBed.inject(FluentThemeService);
    const doc = TestBed.inject(DOCUMENT);

    expect(service.theme()).toBe(webLightTheme);

    service.setTheme(webDarkTheme);
    expect(service.theme()).toBe(webDarkTheme);
    expect(service.cssVariables()['--colorNeutralBackground1']).toBe(
      webDarkTheme.colorNeutralBackground1,
    );

    const styleEl = doc.head.querySelector('style[data-fui-theme="root"]');
    expect(styleEl?.textContent).toContain(
      `--colorNeutralBackground1:${webDarkTheme.colorNeutralBackground1};`,
    );

    service.patchTheme({
      colorBrandBackground: '#123456',
      colorNeutralBackground1: undefined,
    });
    expect(service.theme().colorBrandBackground).toBe('#123456');
    expect(service.theme().colorNeutralBackground1).toBe(webDarkTheme.colorNeutralBackground1);
    expect(styleEl?.textContent).toContain('--colorBrandBackground:#123456;');
  });

  it('既存の SSR レンダリング済み style 要素を重複作成せず再利用する', () => {
    const doc = TestBed.inject(DOCUMENT);
    const ssrStyle = doc.createElement('style');
    ssrStyle.setAttribute('data-fui-theme', 'root');
    ssrStyle.textContent = ':root{--colorNeutralBackground1:#000000;}';
    doc.head.appendChild(ssrStyle);

    try {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideFluentTheme(webLightTheme)],
      });

      const refreshedDoc = TestBed.inject(DOCUMENT);
      const allStyles = refreshedDoc.head.querySelectorAll('style[data-fui-theme="root"]');
      expect(allStyles.length).toBe(1);
      expect(allStyles[0].textContent).toContain(
        `--colorNeutralBackground1:${webLightTheme.colorNeutralBackground1};`,
      );
    } finally {
      ssrStyle.remove();
    }
  });

  it('provideFluentTheme 未設定時は webLightTheme にフォールバックする', () => {
    TestBed.configureTestingModule({});

    const service = TestBed.inject(FluentThemeService);
    expect(service.theme()).toBe(webLightTheme);
  });
});
