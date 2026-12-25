import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiImage } from './image';

describe('FuiImage', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiImage],
    template: `
      <img fuiImage src="a.png" alt="A" />
      <img fuiImage src="b.png" alt="B" fit="cover" shape="circular" bordered shadow block />
    `,
  })
  class HostComponent {}

  it('keeps the native image and applies variants', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const [plain, styled] = (fixture.nativeElement as HTMLElement).querySelectorAll('img');

    expect([plain.alt, plain.getAttribute('src')]).toEqual(['A', 'a.png']);
    expect(plain.classList).not.toContain('fui-image--bordered');
    for (const name of ['fit-cover', 'circular', 'bordered', 'shadow', 'block']) {
      expect(styled.classList).toContain(`fui-image--${name}`);
    }
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('alt="B"');
  });
});
