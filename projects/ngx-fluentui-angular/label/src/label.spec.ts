import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiLabel } from './label';

describe('FuiLabel', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiLabel],
    template: `
      <label fuiLabel for="name">Name</label><input id="name" />
      <label fuiLabel size="large" weight="semibold" required disabled>Email</label>
    `,
  })
  class HostComponent {}

  it('keeps native label association and reflects size, weight, required and disabled', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const [name, email] = (fixture.nativeElement as HTMLElement).querySelectorAll('label');

    expect(name.control?.id).toBe('name');
    expect(name.querySelector('.fui-label__required')).toBeNull();
    expect(name.className).toBe('fui-label');
    expect([...email.classList].sort()).toEqual([
      'fui-label',
      'fui-label--disabled',
      'fui-label--large',
      'fui-label--semibold',
    ]);
    const indicator = email.querySelector('.fui-label__required')!;
    expect(indicator.textContent).toBe('*');
    expect(indicator.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('fui-label--large');
  });
});
