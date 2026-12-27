import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { FuiInteractionTag } from './interaction-tag';
import { FuiInteractionTagPrimary } from './interaction-tag-primary';
import { FuiInteractionTagSecondary } from './interaction-tag-secondary';
import { FuiTag } from './tag';
import {
  type FuiTagAppearance,
  FuiTagIcon,
  FuiTagMedia,
  FuiTagSecondaryText,
  type FuiTagShape,
  type FuiTagSize,
} from './tag-context';
import { FuiTagGroup } from './tag-group';

describe('FuiTag, FuiTagGroup & FuiInteractionTag', () => {
  it('renders Tag appearances, sizes, shapes, slots, and disabled state', async () => {
    @Component({
      imports: [FuiTag, FuiTagIcon, FuiTagSecondaryText],
      template: `
        <fui-tag
          [appearance]="appearance()"
          [size]="size()"
          [shape]="shape()"
          [selected]="selected()"
          [disabled]="disabled()"
        >
          <span fuiTagIcon id="ico">★</span>
          Primary
          <span fuiTagSecondaryText id="sec">Secondary</span>
        </fui-tag>
      `,
    })
    class HostComponent {
      readonly appearance = signal<FuiTagAppearance>('outline');
      readonly size = signal<FuiTagSize>('small');
      readonly shape = signal<FuiTagShape>('circular');
      readonly selected = signal(false);
      readonly disabled = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const surface = fixture.nativeElement.querySelector('.fui-tag__surface') as HTMLElement;
    expect(surface.tagName).toBe('SPAN');
    expect(surface.classList.contains('fui-tag__surface--outline')).toBe(true);
    expect(surface.classList.contains('fui-tag__surface--small')).toBe(true);
    expect(surface.classList.contains('fui-tag__surface--circular')).toBe(true);
    expect(surface.querySelector('#ico')).not.toBeNull();
    expect(surface.querySelector('#sec')).not.toBeNull();

    fixture.componentInstance.appearance.set('brand');
    fixture.componentInstance.size.set('extra-small');
    fixture.componentInstance.selected.set(true);
    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();

    expect(surface.classList.contains('fui-tag__surface--brand')).toBe(true);
    expect(surface.classList.contains('fui-tag__surface--extra-small')).toBe(true);
    expect(surface.classList.contains('fui-tag__surface--selected')).toBe(true);
    expect(surface.classList.contains('fui-tag__surface--disabled')).toBe(true);
  });

  it('dismisses tags via click, Delete, and Backspace, and moves focus to a neighboring tag', async () => {
    @Component({
      imports: [FuiTagGroup, FuiTag],
      template: `
        <fui-tag-group dismissible (dismiss)="remove($event)" aria-label="Skills">
          @for (tag of tags(); track tag) {
            <fui-tag [value]="tag">{{ tag }}</fui-tag>
          }
        </fui-tag-group>
      `,
    })
    class HostComponent {
      readonly tags = signal(['alpha', 'beta', 'gamma']);
      remove(value: string): void {
        this.tags.update((list) => list.filter((item) => item !== value));
      }
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const buttons = () =>
      Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
          'button.fui-tag__surface',
        ),
      );

    expect(buttons().length).toBe(3);

    // Focus 'alpha' and press Delete -> 'alpha' removed, focus moves to next tag ('beta')
    buttons()[0].focus();
    buttons()[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();

    expect(fixture.componentInstance.tags()).toEqual(['beta', 'gamma']);
    expect(document.activeElement).toBe(buttons()[0]);
    expect(buttons()[0].textContent?.trim()).toBe('beta');

    // Focus last tag ('gamma') and press Backspace -> focus moves to previous tag ('beta')
    buttons()[1].focus();
    buttons()[1].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();

    expect(fixture.componentInstance.tags()).toEqual(['beta']);
    expect(document.activeElement).toBe(buttons()[0]);

    // Click remaining tag dismisses it
    buttons()[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.tags()).toEqual([]);
  });

  it('operates InteractionTag primary and secondary actions independently with selection and dismiss', async () => {
    @Component({
      imports: [
        FuiTagGroup,
        FuiInteractionTag,
        FuiInteractionTagPrimary,
        FuiInteractionTagSecondary,
        FuiTagMedia,
      ],
      template: `
        <fui-tag-group
          selectable
          [(selectedValues)]="selected"
          (dismiss)="remove($event)"
          aria-label="Filters"
        >
          @for (tag of tags(); track tag) {
            <fui-interaction-tag [value]="tag">
              <button fuiInteractionTagPrimary (click)="primaryClicks.push(tag)">
                <span fuiTagMedia aria-hidden="true">●</span>
                {{ tag }}
              </button>
              <button fuiInteractionTagSecondary aria-label="Remove"></button>
            </fui-interaction-tag>
          }
        </fui-tag-group>
      `,
    })
    class HostComponent {
      readonly tags = signal(['one', 'two']);
      readonly selected = signal<readonly string[]>(['one']);
      readonly primaryClicks: string[] = [];
      remove(value: string): void {
        this.tags.update((list) => list.filter((item) => item !== value));
      }
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const primaries = () =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('button[fuiInteractionTagPrimary]'));
    const secondaries = () =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('button[fuiInteractionTagSecondary]'));

    expect(primaries()[0].getAttribute('aria-pressed')).toBe('true');
    expect(primaries()[1].getAttribute('aria-pressed')).toBe('false');
    expect(secondaries()[0].getAttribute('aria-labelledby')).toBe(
      `${primaries()[0].id} ${secondaries()[0].id}`,
    );

    // Click primary toggles selection without dismissing
    primaries()[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.primaryClicks).toEqual(['two']);
    expect(fixture.componentInstance.selected()).toEqual(['one', 'two']);
    expect(fixture.componentInstance.tags()).toEqual(['one', 'two']);

    // Arrow navigation moves between buttons in the group
    primaries()[0].focus();
    primaries()[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(document.activeElement).toBe(secondaries()[0]);

    // Pressing Delete on secondary button of 'one' dismisses 'one' and moves focus to 'two'
    secondaries()[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.tags()).toEqual(['two']);
    expect(document.activeElement).toBe(primaries()[0]);
  });

  it('renders safely on the server (SSR)', async () => {
    @Component({
      selector: 'app-ssr-tags',
      imports: [
        FuiTagGroup,
        FuiTag,
        FuiInteractionTag,
        FuiInteractionTagPrimary,
        FuiInteractionTagSecondary,
      ],
      template: `
        <fui-tag-group aria-label="SSR tags">
          <fui-tag value="a">Alpha</fui-tag>
          <fui-interaction-tag value="b">
            <button fuiInteractionTagPrimary>Beta</button>
            <button fuiInteractionTagSecondary aria-label="Remove"></button>
          </fui-interaction-tag>
        </fui-tag-group>
      `,
    })
    class SsrHost {}

    const html = await renderApplication(
      (context) =>
        bootstrapApplication(SsrHost, { providers: [provideServerRendering()] }, context),
      { document: '<app-ssr-tags></app-ssr-tags>' },
    );

    expect(html).toContain('fui-tag-group');
    expect(html).toContain('Alpha');
    expect(html).toContain('fui-interaction-tag-primary');
    expect(html).toContain('fui-interaction-tag-secondary');
  });
});
