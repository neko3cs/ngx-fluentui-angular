import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { renderOnServer } from '../../testing/test-utils';
import { FuiProgressBar } from './progress-bar';

describe('FuiProgressBar', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiField, FuiProgressBar],
    template: `
      <fui-progress-bar
        aria-label="Upload"
        thickness="large"
        shape="square"
        max="200"
        [value]="value()"
      />
      <fui-field label="Copy" validationState="success" hint="3 files">
        <fui-progress-bar value="0.5" />
      </fui-field>
    `,
  })
  class HostComponent {
    readonly value = signal<number | undefined>(50);
  }

  it('exposes determinate and indeterminate progress', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const progress = (fixture.nativeElement as HTMLElement).querySelector('fui-progress-bar')!;
    const bar = progress.querySelector<HTMLElement>('.fui-progress-bar__bar')!;
    const aria = () =>
      ['valuemin', 'valuemax', 'valuenow'].map((name) => progress.getAttribute(`aria-${name}`));

    expect(progress.getAttribute('role')).toBe('progressbar');
    expect(progress.getAttribute('aria-label')).toBe('Upload');
    expect(aria()).toEqual(['0', '200', '50']);
    expect(bar.style.width).toBe('25%');

    fixture.componentInstance.value.set(500);
    await fixture.whenStable();
    expect(bar.style.width).toBe('100%');

    fixture.componentInstance.value.set(undefined);
    await fixture.whenStable();
    expect(aria()).toEqual([null, null, null]);
    expect(progress.classList).toContain('fui-progress-bar--indeterminate');
    expect(bar.style.width).toBe('');
  });

  it('takes its name, description and color from <fui-field>', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const field = (fixture.nativeElement as HTMLElement).querySelector('fui-field')!;
    const progress = field.querySelector('fui-progress-bar')!;
    expect(progress.getAttribute('aria-labelledby')).toBe(field.querySelector('label')!.id);
    expect(progress.getAttribute('aria-describedby')).toBe(
      field.querySelector('.fui-field__hint')!.id,
    );
    expect(progress.classList).toContain('fui-progress-bar--success');
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('width: 25%');
  });
});
