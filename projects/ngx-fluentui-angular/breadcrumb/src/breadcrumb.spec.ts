import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FluentProvider } from '@neko3cs/ngx-fluentui-angular/theme';
import { press, renderOnServer } from '../../testing/test-utils';
import {
  FuiBreadcrumb,
  FuiBreadcrumbButton,
  FuiBreadcrumbDivider,
  type FuiBreadcrumbFocusMode,
  FuiBreadcrumbItem,
} from './breadcrumb';

describe('FuiBreadcrumb', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [
      FluentProvider,
      FuiBreadcrumb,
      FuiBreadcrumbButton,
      FuiBreadcrumbDivider,
      FuiBreadcrumbItem,
    ],
    template: `
      <fui-fluent-provider [dir]="dir()">
        <fui-breadcrumb aria-label="Path" size="large" [focusMode]="focusMode()">
          <li fuiBreadcrumbItem><a id="home" fuiBreadcrumbButton href="#home">Home</a></li>
          <li fuiBreadcrumbDivider></li>
          <li fuiBreadcrumbItem><button id="docs" fuiBreadcrumbButton>Docs</button></li>
          <li fuiBreadcrumbDivider>/</li>
          <li fuiBreadcrumbItem>
            <a
              id="page"
              fuiBreadcrumbButton
              href="#page"
              [current]="current()"
              (click)="clicks.set(clicks() + 1)"
              >Page</a
            >
          </li>
        </fui-breadcrumb>
      </fui-fluent-provider>
    `,
  })
  class HostComponent {
    readonly dir = signal<'ltr' | 'rtl'>('ltr');
    readonly focusMode = signal<FuiBreadcrumbFocusMode>('tab');
    readonly current = signal(true);
    readonly clicks = signal(0);
  }

  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const [home, docs, page] = ['home', 'docs', 'page'].map((id) => document.getElementById(id)!);
    return { fixture, host: fixture.componentInstance, home, docs, page };
  }

  it('初期描画時、名前付きランドマークとリスト構造を持ち区切り文字が支援技術から隠される', async () => {
    const { fixture, home } = await setup();
    const el = fixture.nativeElement as HTMLElement;
    const nav = el.querySelector('nav')!;
    expect(nav.getAttribute('aria-label')).toBe('Path');
    expect(el.querySelector('fui-breadcrumb')!.hasAttribute('aria-label')).toBe(false);
    expect(nav.querySelector('ol')!.children.length).toBe(5);
    const dividers = nav.querySelectorAll('.fui-breadcrumb-divider');
    expect([...dividers].map((d) => d.getAttribute('aria-hidden'))).toEqual(['true', 'true']);
    expect(dividers[0].querySelector('svg')).not.toBeNull();
    expect(dividers[1].textContent!.trim()).toBe('/');
    expect(home.className).toContain('fui-button--subtle');
    expect(home.className).toContain('fui-breadcrumb-button--large');
    expect(home.getAttribute('href')).toBe('#home');
    expect(home.hasAttribute('tabindex')).toBe(false);
  });

  it('current=true のとき、現在ページとしてマークされクリックが抑止される', async () => {
    const { fixture, host, home, page } = await setup();
    expect(home.hasAttribute('aria-current')).toBe(false);
    expect(page.getAttribute('aria-current')).toBe('page');
    expect(page.getAttribute('aria-disabled')).toBe('true');
    expect(page.hasAttribute('href')).toBe(false);
    expect(page.getAttribute('tabindex')).toBe('0');
    page.click();
    expect(host.clicks()).toBe(0);

    host.current.set(false);
    await fixture.whenStable();
    expect(page.hasAttribute('aria-current')).toBe(false);
    expect(page.hasAttribute('aria-disabled')).toBe(false);
    expect(page.getAttribute('href')).toBe('#page');
  });

  it('focusMode="arrow" のとき、単一タブストップとなり Arrow キーで移動できる', async () => {
    const { fixture, host, home, docs, page } = await setup();
    expect(press(home, 'ArrowRight').defaultPrevented).toBe(false);
    host.focusMode.set('arrow');
    await fixture.whenStable();
    const tabIndexes = () => [home, docs, page].map((item) => item.getAttribute('tabindex'));
    expect(tabIndexes()).toEqual(['0', '-1', '-1']);

    home.focus();
    press(home, 'ArrowRight');
    await fixture.whenStable();
    expect(document.activeElement).toBe(docs);
    expect(tabIndexes()).toEqual(['-1', '0', '-1']);
    press(docs, 'End');
    expect(document.activeElement).toBe(page);
    press(page, 'ArrowRight');
    expect(document.activeElement).toBe(home);

    host.dir.set('rtl');
    await fixture.whenStable();
    press(home, 'ArrowLeft');
    expect(document.activeElement).toBe(docs);
  });

  it('focusMode="arrow" のとき、無効な <a> をスキップしつつ disabledFocusable と current にはフォーカスできる', async () => {
    @Component({
      imports: [FuiBreadcrumb, FuiBreadcrumbButton, FuiBreadcrumbDivider, FuiBreadcrumbItem],
      template: `
        <fui-breadcrumb aria-label="Disabled Path" focusMode="arrow">
          <li fuiBreadcrumbItem>
            <a id="first-disabled" fuiBreadcrumbButton href="#first" disabled>First</a>
          </li>
          <li fuiBreadcrumbDivider></li>
          <li fuiBreadcrumbItem>
            <a id="enabled-link" fuiBreadcrumbButton href="#enabled">Enabled</a>
          </li>
          <li fuiBreadcrumbDivider></li>
          <li fuiBreadcrumbItem>
            <a id="mid-disabled" fuiBreadcrumbButton href="#mid" disabled>Mid</a>
          </li>
          <li fuiBreadcrumbDivider></li>
          <li fuiBreadcrumbItem>
            <a id="focusable-disabled" fuiBreadcrumbButton href="#focusable" disabledFocusable>
              FocusableDisabled
            </a>
          </li>
          <li fuiBreadcrumbDivider></li>
          <li fuiBreadcrumbItem>
            <a id="current-link" fuiBreadcrumbButton href="#current" current>Current</a>
          </li>
        </fui-breadcrumb>
      `,
    })
    class DisabledAnchorHost {}

    const fixture = TestBed.createComponent(DisabledAnchorHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();

    const firstDisabled = document.getElementById('first-disabled')!;
    const enabledLink = document.getElementById('enabled-link')!;
    const midDisabled = document.getElementById('mid-disabled')!;
    const focusableDisabled = document.getElementById('focusable-disabled')!;
    const currentLink = document.getElementById('current-link')!;

    // First disabled anchor should not take the initial tab stop
    expect(firstDisabled.getAttribute('tabindex')).toBe('-1');
    expect(enabledLink.getAttribute('tabindex')).toBe('0');
    expect(midDisabled.getAttribute('tabindex')).toBe('-1');

    // ArrowRight from enabledLink skips midDisabled and lands on focusableDisabled
    enabledLink.focus();
    press(enabledLink, 'ArrowRight');
    await fixture.whenStable();
    expect(document.activeElement).toBe(focusableDisabled);

    // ArrowRight moves to currentLink
    press(focusableDisabled, 'ArrowRight');
    await fixture.whenStable();
    expect(document.activeElement).toBe(currentLink);

    // ArrowRight wraps around, skipping firstDisabled and landing on enabledLink
    press(currentLink, 'ArrowRight');
    await fixture.whenStable();
    expect(document.activeElement).toBe(enabledLink);

    // Home/End also respect focusable items only
    press(enabledLink, 'End');
    expect(document.activeElement).toBe(currentLink);
    press(currentLink, 'Home');
    expect(document.activeElement).toBe(enabledLink);

    fixture.destroy();
  });

  it('SSR 実行時、エラーなく描画される', async () => {
    const html = await renderOnServer(HostComponent);
    expect(html).toContain('aria-label="Path"');
    expect(html).toContain('aria-current="page"');
  });
});
