import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiSpinner } from './spinner';

describe('FuiSpinner', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiSpinner],
    template: `
      <fui-spinner size="huge" appearance="inverted" labelPosition="below" [label]="label()" />
    `,
  })
  class HostComponent {
    readonly label = signal('Loading');
  }

  it('is a progressbar named by its label', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const spinner = (fixture.nativeElement as HTMLElement).querySelector('fui-spinner')!;

    expect(spinner.getAttribute('role')).toBe('progressbar');
    const id = spinner.getAttribute('aria-labelledby');
    expect(spinner.querySelector(`[id="${id}"]`)!.textContent).toBe('Loading');
    for (const name of ['huge', 'inverted', 'label-below']) {
      expect(spinner.classList).toContain(`fui-spinner--${name}`);
    }

    fixture.componentInstance.label.set('');
    await fixture.whenStable();
    expect(spinner.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('Loading');
  });
});
