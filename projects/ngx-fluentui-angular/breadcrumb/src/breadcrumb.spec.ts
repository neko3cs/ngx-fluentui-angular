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

  it('is a named landmark with a list, hiding dividers from assistive technology', async () => {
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

  it('marks the current page and suppresses its clicks', async () => {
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

  it('is one tab stop with arrow keys in the arrow focus mode', async () => {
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

  it('renders on the server', async () => {
    const html = await renderOnServer(HostComponent);
    expect(html).toContain('aria-label="Path"');
    expect(html).toContain('aria-current="page"');
  });
});
