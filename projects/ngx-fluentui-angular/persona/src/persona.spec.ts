import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderOnServer } from '../../testing/test-utils';
import { FuiPersona } from './persona';

describe('FuiPersona', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FuiPersona],
    template: `
      <fui-persona
        name="Kevin Sturgis"
        secondaryText="Engineer"
        tertiaryText="Tokyo"
        quaternaryText="9:00"
        size="huge"
        textPosition="before"
        textAlignment="center"
        presence="away"
        [presenceOnly]="presenceOnly()"
      />
    `,
  })
  class HostComponent {
    readonly presenceOnly = signal(false);
  }

  it('renders the avatar and text lines without repeating the name', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const persona = (fixture.nativeElement as HTMLElement).querySelector('fui-persona')!;
    const lines = [...persona.querySelectorAll('.fui-persona__text > span')];

    expect(lines.map((line) => line.textContent)).toEqual([
      'Kevin Sturgis',
      'Engineer',
      'Tokyo',
      '9:00',
    ]);
    for (const name of ['huge', 'before', 'align-center']) {
      expect(persona.classList).toContain(`fui-persona--${name}`);
    }
    const avatar = persona.querySelector<HTMLElement>('fui-avatar')!;
    expect(avatar.style.getPropertyValue('--fui-avatar-size')).toBe('56px');
    expect(avatar.textContent).toContain('KS');
    expect(avatar.getAttribute('aria-label')).toBe('away');

    fixture.componentInstance.presenceOnly.set(true);
    await fixture.whenStable();
    expect(persona.querySelector('fui-avatar')).toBeNull();
    expect(persona.querySelector('fui-presence-badge')!.getAttribute('aria-label')).toBe('away');
  });

  it('renders on the server', async () => {
    expect(await renderOnServer(HostComponent)).toContain('Kevin Sturgis');
  });
});
