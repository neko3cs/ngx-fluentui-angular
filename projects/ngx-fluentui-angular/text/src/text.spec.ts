import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiText, type FuiTextPreset } from './text';

describe('FuiText', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiText],
    template: `
      <span fuiText>Default</span>
      <h1 fuiText class="own" [preset]="preset()">Title</h1>
      <p
        fuiText
        preset="title1"
        [size]="200"
        weight="bold"
        font="monospace"
        align="center"
        italic
        underline
        strikethrough
        truncate
        block
        [wrap]="false"
      >
        Custom
      </p>
    `,
  })
  class HostComponent {
    readonly preset = signal<FuiTextPreset>('title1');
  }

  it('applies the default typography, presets and overrides', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const classes = (selector: string) => el.querySelector(selector)!.classList;

    expect([...classes('span')].sort()).toEqual([
      'fui-text',
      'fui-text--align-start',
      'fui-text--font-base',
      'fui-text--regular',
      'fui-text--size-300',
    ]);
    expect(classes('h1')).toContain('own');
    expect(classes('h1')).toContain('fui-text--size-800');
    expect(classes('h1')).toContain('fui-text--semibold');
    for (const name of [
      'size-200',
      'bold',
      'font-monospace',
      'align-center',
      'italic',
      'underline',
      'strikethrough',
      'truncate',
      'block',
      'nowrap',
    ]) {
      expect(classes('p')).toContain(`fui-text--${name}`);
    }

    fixture.componentInstance.preset.set('caption1');
    await fixture.whenStable();
    expect(classes('h1')).toContain('fui-text--size-200');
    expect(classes('h1')).not.toContain('fui-text--size-800');
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('fui-text--size-800');
  });
});
