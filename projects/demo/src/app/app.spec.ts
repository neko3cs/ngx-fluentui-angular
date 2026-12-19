import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { webDarkTheme, webLightTheme } from '@fluentui/tokens';
import { FUI_VERSION } from '@neko3cs/ngx-fluentui-angular/core';
import { FluentThemeService, provideFluentTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideFluentTheme(webLightTheme)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title, library version, and nested FluentProvider', async () => {
    const doc = TestBed.inject(DOCUMENT);
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('@neko3cs/ngx-fluentui-angular');
    expect(compiled.textContent).toContain(FUI_VERSION);

    const nestedProvider = compiled.querySelector('.demo-nested') as HTMLElement;
    const scopeId = nestedProvider.getAttribute('data-fui-theme-scope');
    expect(scopeId).toMatch(/^fui-theme-/);
    expect(
      doc.head.querySelector(`style[data-fui-theme-scope="${scopeId}"]`)?.textContent,
    ).toContain(`--colorNeutralBackground1:${webDarkTheme.colorNeutralBackground1};`);
  });

  it('should switch application theme and invert nested theme on button click', async () => {
    const doc = TestBed.inject(DOCUMENT);
    const fixture = TestBed.createComponent(App);
    const themeService = TestBed.inject(FluentThemeService);
    await fixture.whenStable();

    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('button.demo-btn'),
    ) as HTMLButtonElement[];
    const darkButton = buttons.find((btn) => btn.textContent?.includes('Web Dark'));
    expect(darkButton).toBeDefined();

    darkButton?.click();
    await fixture.whenStable();

    expect(themeService.theme()).toBe(webDarkTheme);
    const nestedProvider = fixture.nativeElement.querySelector('.demo-nested') as HTMLElement;
    const scopeId = nestedProvider.getAttribute('data-fui-theme-scope');
    expect(
      doc.head.querySelector(`style[data-fui-theme-scope="${scopeId}"]`)?.textContent,
    ).toContain(`--colorNeutralBackground1:${webLightTheme.colorNeutralBackground1};`);
  });
});
