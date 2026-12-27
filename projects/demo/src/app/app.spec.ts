import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { FUI_VERSION } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FluentThemeService,
  provideFluentTheme,
  teamsHighContrastTheme,
  webDarkTheme,
  webLightTheme,
} from '@neko3cs/ngx-fluentui-angular/theme';
import { App } from './app';
import { routes } from './app.routes';

async function renderAt(url: string) {
  const root = TestBed.createComponent(App);
  await TestBed.inject(Router).navigateByUrl(url);
  await root.whenStable();
  return { root, el: root.nativeElement as HTMLElement };
}

function clickByText(scope: HTMLElement, selector: string, text: string): HTMLElement {
  const target = Array.from(scope.querySelectorAll<HTMLElement>(selector)).find(
    (el) => el.textContent?.trim() === text,
  );
  expect(target, `"${text}" (${selector})`).toBeDefined();
  target!.click();
  return target!;
}

describe('App', () => {
  beforeEach(async () => {
    globalThis.localStorage?.removeItem('ngx-fluentui-demo-locale');
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideFluentTheme(webLightTheme)],
    }).compileComponents();
  });

  describe('shell', () => {
    it('renders title, version, navigation, theme switch and disclaimer', async () => {
      const { el } = await renderAt('/');

      expect(el.querySelector('.app-brand-title')?.textContent).toContain(
        '@neko3cs/ngx-fluentui-angular',
      );
      expect(el.querySelector('.app-badge')?.textContent).toContain(FUI_VERSION);

      const links = Array.from(el.querySelectorAll('nav.app-nav a')).map((a) => [
        a.textContent?.trim(),
        a.getAttribute('href'),
      ]);
      expect(links).toEqual([
        ['Home', '/'],
        ['Docs', '/docs'],
        ['Components', '/components'],
        ['GitHub', 'https://github.com/neko3cs/ngx-fluentui-angular'],
      ]);

      const themeButtons = Array.from(el.querySelectorAll('.app-theme-switch button')).map((b) =>
        b.textContent?.trim(),
      );
      expect(themeButtons).toEqual(['Light', 'Dark', 'High Contrast']);

      expect(el.querySelector('footer')?.textContent).toContain(
        'This is an unofficial community project and is not affiliated with, endorsed by, or sponsored by Microsoft or Google.',
      );
    });

    it('switches global theme between Light, Dark and High Contrast', async () => {
      const { root, el } = await renderAt('/');
      const themeService = TestBed.inject(FluentThemeService);
      const switcher = el.querySelector('.app-theme-switch') as HTMLElement;

      clickByText(switcher, 'button', 'Dark');
      await root.whenStable();
      expect(themeService.theme()).toBe(webDarkTheme);

      clickByText(switcher, 'button', 'High Contrast');
      await root.whenStable();
      expect(themeService.theme()).toBe(teamsHighContrastTheme);

      clickByText(switcher, 'button', 'Light');
      await root.whenStable();
      expect(themeService.theme()).toBe(webLightTheme);
    });

    it('switches language between EN and 日本語 across Home, Docs, and Components', async () => {
      const doc = TestBed.inject(DOCUMENT);
      const { root, el } = await renderAt('/docs/quick-start');
      const localeSwitcher = el.querySelector('.app-locale-switch') as HTMLElement;

      clickByText(localeSwitcher, 'button', '日本語');
      await root.whenStable();
      expect(doc.documentElement.lang).toBe('ja');
      expect(el.querySelector('.demo-lead')?.textContent).toContain('インストールして');

      await TestBed.inject(Router).navigateByUrl('/docs/signal-forms');
      await root.whenStable();
      clickByText(el, 'button[type="submit"]', '送信');
      await root.whenStable();
      expect(el.textContent).toContain('メールアドレスは必須です。');

      await TestBed.inject(Router).navigateByUrl('/components/image');
      await root.whenStable();
      const searchInput = el.querySelector<HTMLInputElement>('nav[aria-label="Components"] input')!;
      expect(searchInput.getAttribute('placeholder')).toBe('コンポーネントを検索...');
      expect(searchInput.getAttribute('aria-label')).toBe('コンポーネントを検索');
      expect(el.querySelector('.demo-lead')?.textContent).toContain('ネイティブの img 要素に');

      searchInput.value = 'ダイアログ';
      searchInput.dispatchEvent(new Event('input'));
      await root.whenStable();
      expect(el.querySelector('nav[aria-label="Components"]')?.textContent).toContain('Dialog');

      clickByText(localeSwitcher, 'button', 'EN');
      await root.whenStable();
      expect(doc.documentElement.lang).toBe('en');
      expect(searchInput.getAttribute('placeholder')).toBe('Filter components...');
      expect(el.querySelector('.demo-lead')?.textContent).toContain('Apply fuiImage');
    });
  });

  describe('home (LP)', () => {
    it('renders hero, quick start and live preview with a nested FluentProvider scope', async () => {
      const doc = TestBed.inject(DOCUMENT);
      const { el } = await renderAt('/');

      const hero = el.querySelector('section[aria-label="Hero"]') as HTMLElement;
      expect(hero.textContent).toContain('Explore Components');
      expect(hero.querySelector('a[href="/components"]')).not.toBeNull();
      expect(el.querySelector('section[aria-label="Highlights"]')).not.toBeNull();
      expect(el.querySelector('section[aria-label="Quick Start"]')?.textContent).toContain(
        'provideFluentTheme(webLightTheme)',
      );
      expect(el.querySelector('section[aria-label="Unofficial Project Notice"]')).not.toBeNull();

      const nested = el.querySelector('.demo-nested[data-fui-theme-scope]') as HTMLElement;
      const scopeId = nested.getAttribute('data-fui-theme-scope');
      expect(scopeId).toMatch(/^fui-theme-/);
      expect(
        doc.head.querySelector(`style[data-fui-theme-scope="${scopeId}"]`)?.textContent,
      ).toContain(`--colorNeutralBackground1:${webDarkTheme.colorNeutralBackground1};`);
      expect(el.querySelector('fui-fluent-provider[dir="rtl"]')).not.toBeNull();
    });

    it('inverts the nested theme when the global theme changes', async () => {
      const doc = TestBed.inject(DOCUMENT);
      const { root, el } = await renderAt('/');

      clickByText(el.querySelector('.app-theme-switch') as HTMLElement, 'button', 'Dark');
      await root.whenStable();

      const nested = el.querySelector('.demo-nested[data-fui-theme-scope]') as HTMLElement;
      const scopeId = nested.getAttribute('data-fui-theme-scope');
      expect(
        doc.head.querySelector(`style[data-fui-theme-scope="${scopeId}"]`)?.textContent,
      ).toContain(`--colorNeutralBackground1:${webLightTheme.colorNeutralBackground1};`);
    });
  });

  describe('docs', () => {
    it('redirects /docs to quick-start and renders the docs sidebar', async () => {
      const { el } = await renderAt('/docs');
      expect(el.querySelector('nav[aria-label="Documentation"]')?.textContent).toContain(
        'Quick Start',
      );
      expect(el.querySelector('h1')?.textContent).toBe('Quick Start');
    });

    it.each([
      ['quick-start', 'Quick Start'],
      ['theming', 'Theming'],
      ['signal-forms', 'Signal Forms'],
      ['accessibility', 'Accessibility'],
    ])('renders the %s guide page', async (path, title) => {
      const { el } = await renderAt(`/docs/${path}`);
      expect(el.querySelector('h1')?.textContent?.trim()).toBe(title);
    });
  });

  describe('components', () => {
    it('redirects /components to the theme page and renders the categorized sidebar and API reference', async () => {
      const { el } = await renderAt('/components');
      const sidebar = el.querySelector('nav[aria-label="Components"]') as HTMLElement;
      expect(sidebar.textContent).toContain('Forms');
      expect(sidebar.textContent).toContain('Dropdown');
      expect(el.querySelector('app-theme-demo-page')).not.toBeNull();
      expect(
        el.querySelector('section[aria-label="Usage and API Reference"]')?.textContent,
      ).toContain('@neko3cs/ngx-fluentui-angular/theme');
    });

    it('renders the theme page', async () => {
      const { el } = await renderAt('/components/theme');
      expect(el.querySelector('section[aria-label="Nested FluentProvider"]')).not.toBeNull();
      expect(el.querySelector('section[aria-label="Overlay theme"]')).not.toBeNull();
    });

    it('renders Button variations and suppresses disabledFocusable clicks', async () => {
      const { root, el } = await renderAt('/components/button');
      const showcase = el.querySelector('section[aria-label="Button showcase"]') as HTMLElement;

      const primary = showcase.querySelector('button.fui-button--primary') as HTMLButtonElement;
      const focusable = Array.from(showcase.querySelectorAll('button.fui-button')).find(
        (b) => b.textContent?.trim() === 'Disabled Focusable',
      ) as HTMLButtonElement;
      expect(focusable.getAttribute('aria-disabled')).toBe('true');

      primary.click();
      focusable.click();
      await root.whenStable();

      expect(showcase.textContent).toContain('Action count: 1');
    });

    it('renders Field with ARIA associations and switches validation state', async () => {
      const { root, el } = await renderAt('/components/field');
      const showcase = el.querySelector('section[aria-label="Field showcase"]') as HTMLElement;

      const emailInput = showcase.querySelector('input[type="email"]') as HTMLInputElement;
      expect(emailInput.getAttribute('aria-invalid')).toBe('true');
      expect(emailInput.getAttribute('aria-describedby')).toBeTruthy();

      clickByText(showcase, 'button.fui-button', 'Success');
      await root.whenStable();

      expect(emailInput.getAttribute('aria-invalid')).toBeNull();
      expect(showcase.textContent).toContain('Email verified.');
    });

    it('renders the Input page and validates the Signal Forms sample', async () => {
      const { root, el } = await renderAt('/components/input');
      expect(el.querySelector('section[aria-label="Input showcase"]')).not.toBeNull();

      const forms = el.querySelector('section[aria-label="Input Signal Forms"]') as HTMLElement;
      forms.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      await root.whenStable();
      expect(forms.textContent).toContain('Name is required.');
    });

    it('renders the Checkbox page with select-all behavior', async () => {
      const { root, el } = await renderAt('/components/checkbox');
      const showcase = el.querySelector('section[aria-label="Checkbox showcase"]') as HTMLElement;
      expect(showcase).not.toBeNull();

      const boxes = Array.from(
        showcase.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
      );
      const selectAll = boxes[0];
      expect(selectAll.indeterminate).toBe(true);

      selectAll.click();
      await root.whenStable();
      expect(selectAll.checked).toBe(true);
      expect(selectAll.indeterminate).toBe(false);
    });

    it('renders the Dropdown page', async () => {
      const { el } = await renderAt('/components/dropdown');
      expect(el.querySelector('section[aria-label="Dropdown showcase"]')).not.toBeNull();
      expect(el.querySelector('section[aria-label="Dropdown Signal Forms"]')).not.toBeNull();
      expect(el.querySelectorAll('fui-dropdown').length).toBeGreaterThan(5);
    });

    it.each([
      ['label', 'Label'],
      ['text', 'Text'],
      ['divider', 'Divider'],
      ['link', 'Link'],
      ['textarea', 'Textarea'],
      ['switch', 'Switch'],
      ['radio', 'Radio'],
      ['slider', 'Slider'],
      ['spinbutton', 'SpinButton'],
      ['select', 'Select'],
      ['combobox', 'Combobox'],
      ['search', 'SearchBox'],
      ['infolabel', 'InfoLabel'],
      ['rating', 'Rating'],
      ['color-picker', 'ColorPicker'],
      ['swatch-picker', 'SwatchPicker'],
      ['tag-picker', 'TagPicker'],
      ['badge', 'Badge'],
      ['avatar', 'Avatar'],
      ['persona', 'Persona'],
      ['image', 'Image'],
      ['card', 'Card'],
      ['spinner', 'Spinner'],
      ['progress', 'ProgressBar'],
      ['skeleton', 'Skeleton'],
      ['tags', 'Tag'],
      ['accordion', 'Accordion'],
      ['carousel', 'Carousel'],
      ['message-bar', 'MessageBar'],
      ['toast', 'Toast'],
      ['tooltip', 'Tooltip'],
      ['popover', 'Popover'],
      ['dialog', 'Dialog'],
      ['drawer', 'Drawer'],
      ['teaching-popover', 'TeachingPopover'],
      ['breadcrumb', 'Breadcrumb'],
      ['tabs', 'TabList'],
      ['menu', 'Menu'],
      ['nav', 'Nav'],
      ['toolbar', 'Toolbar'],
      ['overflow', 'Overflow'],
      ['table', 'Table'],
      ['tree', 'Tree'],
      ['list', 'List'],
    ])('renders the %s page', async (path, title) => {
      const { el } = await renderAt(`/components/${path}`);
      expect(el.querySelector('h1')?.textContent).toBe(title);
      expect(el.querySelector(`section[aria-label="${title} showcase"]`)).not.toBeNull();
    });

    it('renders CompoundButton and ToggleButton on the Button page', async () => {
      const { root, el } = await renderAt('/components/button');
      expect(el.querySelector('.fui-compound-button__secondary')?.textContent).toContain(
        'Secondary content',
      );
      const toggle = clickByText(el, '.fui-toggle-button', 'Unchecked');
      await root.whenStable();
      expect(toggle.getAttribute('aria-pressed')).toBe('true');
    });

    it('dismisses a MessageBar and dispatches a Toast', async () => {
      const { root, el } = await renderAt('/components/message-bar');
      el.querySelector<HTMLElement>('[aria-label="Dismiss warning"]')!.click();
      await root.whenStable();
      expect(el.querySelector('.fui-message-bar--warning')).toBeNull();

      await TestBed.inject(Router).navigateByUrl('/components/toast');
      await root.whenStable();
      clickByText(el, 'button.fui-button', 'success');
      await root.whenStable();
      expect(document.querySelector('.fui-toast-container')?.textContent).toContain(
        'This is success',
      );
    });

    it('redirects unknown URLs to the home page', async () => {
      const { el } = await renderAt('/does-not-exist');
      expect(el.querySelector('app-home-page')).not.toBeNull();
    });
  });
});
