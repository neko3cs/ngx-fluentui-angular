import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiSkeleton, type FuiSkeletonAnimation, FuiSkeletonItem } from './skeleton';

describe('FuiSkeleton', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiSkeleton, FuiSkeletonItem],
    template: `
      <fui-skeleton [animation]="animation()" appearance="translucent">
        <fui-skeleton-item shape="circle" [size]="32" />
        <fui-skeleton-item animation="wave" appearance="opaque" />
      </fui-skeleton>
    `,
  })
  class HostComponent {
    readonly animation = signal<FuiSkeletonAnimation>('pulse');
  }

  it('is a busy progressbar whose items inherit the animation and appearance', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const skeleton = el.querySelector('fui-skeleton')!;
    const [circle, line] = el.querySelectorAll<HTMLElement>('fui-skeleton-item');

    expect(skeleton.getAttribute('role')).toBe('progressbar');
    expect(skeleton.getAttribute('aria-busy')).toBe('true');
    expect(skeleton.getAttribute('aria-label')).toBe('Loading Content');
    for (const name of ['circle', 'pulse', 'translucent']) {
      expect(circle.classList).toContain(`fui-skeleton-item--${name}`);
    }
    expect(circle.style.getPropertyValue('--fui-skeleton-item-size')).toBe('32px');
    expect(line.className).not.toMatch(/pulse|translucent/);

    fixture.componentInstance.animation.set('wave');
    await fixture.whenStable();
    expect(circle.className).not.toMatch(/pulse/);
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('aria-busy="true"');
  });
});
