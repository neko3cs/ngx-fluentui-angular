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

  it('renders Button showcase variations and suppresses disabledFocusable clicks', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const showcase = fixture.nativeElement.querySelector(
      'section[aria-label="Button showcase"]',
    ) as HTMLElement;
    expect(showcase).not.toBeNull();

    const primaryBtn = showcase.querySelector('button.fui-button--primary') as HTMLButtonElement;
    const focusableDisabledBtn = Array.from(showcase.querySelectorAll('button.fui-button')).find(
      (el) => el.textContent?.trim() === 'Disabled Focusable',
    ) as HTMLButtonElement;

    expect(primaryBtn).not.toBeNull();
    expect(focusableDisabledBtn).toBeDefined();
    expect(focusableDisabledBtn.getAttribute('aria-disabled')).toBe('true');

    primaryBtn.click();
    focusableDisabledBtn.click();
    await fixture.whenStable();

    expect(showcase.textContent).toContain('Action count: 1');
  });

  it('renders Field showcase with ARIA associations and interactive validation state switching', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const showcase = fixture.nativeElement.querySelector(
      'section[aria-label="Field showcase"]',
    ) as HTMLElement;
    expect(showcase).not.toBeNull();

    const emailInput = showcase.querySelector('input[type="email"]') as HTMLInputElement;
    expect(emailInput.getAttribute('aria-invalid')).toBe('true');
    expect(emailInput.getAttribute('aria-describedby')).toBeTruthy();

    const successBtn = Array.from(showcase.querySelectorAll('button.fui-button')).find(
      (el) => el.textContent?.trim() === 'Success',
    ) as HTMLButtonElement;
    expect(successBtn).toBeDefined();

    successBtn.click();
    await fixture.whenStable();

    expect(emailInput.getAttribute('aria-invalid')).toBeNull();
    expect(showcase.textContent).toContain('Email verified.');
  });
});
