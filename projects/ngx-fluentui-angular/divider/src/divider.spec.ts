import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiDivider } from './divider';

describe('FuiDivider', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiDivider],
    template: `
      <fui-divider />
      <fui-divider appearance="brand" alignContent="start" inset vertical>{{ text() }}</fui-divider>
    `,
  })
  class HostComponent {
    readonly text = signal('Section');
  }

  it('exposes separator semantics and is named by its content', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const [plain, labelled] = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
      'fui-divider',
    );

    expect(plain.getAttribute('role')).toBe('separator');
    expect(plain.getAttribute('aria-orientation')).toBe('horizontal');
    expect(plain.hasAttribute('aria-labelledby')).toBe(false);

    expect(labelled.getAttribute('aria-orientation')).toBe('vertical');
    const id = labelled.getAttribute('aria-labelledby')!;
    expect(labelled.querySelector(`[id="${id}"]`)?.textContent).toBe('Section');
    for (const name of ['brand', 'start', 'inset', 'vertical']) {
      expect(labelled.classList).toContain(`fui-divider--${name}`);
    }

    fixture.componentInstance.text.set('');
    await fixture.whenStable();
    expect(labelled.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('role="separator"');
  });
});
