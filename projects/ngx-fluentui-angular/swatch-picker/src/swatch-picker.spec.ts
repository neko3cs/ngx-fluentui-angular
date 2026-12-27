import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, readonly, required } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiColorSwatch } from './color-swatch';
import { FuiEmptySwatch } from './empty-swatch';
import { FuiImageSwatch } from './image-swatch';
import { FuiSwatchPicker } from './swatch-picker';
import type {
  FuiSwatchPickerFocusMode,
  FuiSwatchShape,
  FuiSwatchSize,
  FuiSwatchSpacing,
} from './swatch-picker-context';
import { FuiSwatchPickerRow } from './swatch-picker-row';

describe('FuiSwatchPicker', () => {
  it('renders row layout with radiogroup/radio ARIA, selection, size/shape/spacing, and arrow navigation', async () => {
    @Component({
      imports: [FuiSwatchPicker, FuiColorSwatch],
      template: `
        <fui-swatch-picker
          [(value)]="selected"
          [focusMode]="focusMode()"
          [size]="size()"
          [shape]="shape()"
          [spacing]="spacing()"
          aria-label="Favorite color"
        >
          <button fuiColorSwatch color="#c50f1f" value="red" aria-label="Red"></button>
          <button fuiColorSwatch color="#107c10" value="green" aria-label="Green" disabled></button>
          <button fuiColorSwatch color="#0078d4" value="blue" aria-label="Blue"></button>
          <button fuiColorSwatch color="#ffb900" value="yellow" aria-label="Yellow"></button>
        </fui-swatch-picker>
      `,
    })
    class HostComponent {
      readonly selected = signal('red');
      readonly focusMode = signal<FuiSwatchPickerFocusMode>('arrow');
      readonly size = signal<FuiSwatchSize>('medium');
      readonly shape = signal<FuiSwatchShape>('rounded');
      readonly spacing = signal<FuiSwatchSpacing>('small');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const group = root.querySelector('[role="radiogroup"]') as HTMLElement;
    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('button[fuiColorSwatch]'));

    expect(group.getAttribute('aria-label')).toBe('Favorite color');
    expect(group.classList.contains('fui-swatch-picker__group--spacing-small')).toBe(true);
    expect(buttons[0].getAttribute('role')).toBe('radio');
    expect(buttons[0].getAttribute('aria-checked')).toBe('true');
    expect(buttons[0].classList.contains('fui-swatch--rounded')).toBe(true);
    expect(buttons[0].getAttribute('tabindex')).toBe('0');
    expect(buttons[2].getAttribute('tabindex')).toBe('-1');
    expect(buttons[1].disabled).toBe(true);
    expect(buttons[1].querySelector('.fui-swatch__disabled-icon')).not.toBeNull();

    // ArrowRight skips disabled green and focuses blue
    buttons[0].focus();
    buttons[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(document.activeElement).toBe(buttons[2]);
    expect(buttons[2].getAttribute('tabindex')).toBe('0');

    // End focuses yellow, ArrowRight wraps to red
    buttons[2].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(document.activeElement).toBe(buttons[3]);

    buttons[3].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(document.activeElement).toBe(buttons[0]);

    // Click selects blue
    buttons[2].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toBe('blue');
    expect(buttons[2].getAttribute('aria-checked')).toBe('true');

    // Switching to focusMode="tab" gives all enabled swatches tabindex="0"
    fixture.componentInstance.focusMode.set('tab');
    await fixture.whenStable();
    expect(buttons[0].getAttribute('tabindex')).toBe('0');
    expect(buttons[2].getAttribute('tabindex')).toBe('0');
    expect(buttons[3].getAttribute('tabindex')).toBe('0');
  });

  it('renders grid layout with grid/row/gridcell ARIA and 2D arrow navigation', async () => {
    @Component({
      imports: [FuiSwatchPicker, FuiSwatchPickerRow, FuiColorSwatch, FuiEmptySwatch],
      template: `
        <fui-swatch-picker layout="grid" [(value)]="selected" aria-label="Color grid">
          <fui-swatch-picker-row>
            <button fuiColorSwatch color="#c50f1f" value="r0c0" aria-label="r0c0"></button>
            <button fuiColorSwatch color="#107c10" value="r0c1" aria-label="r0c1"></button>
          </fui-swatch-picker-row>
          <fui-swatch-picker-row>
            <button fuiColorSwatch color="#0078d4" value="r1c0" aria-label="r1c0"></button>
            <button fuiEmptySwatch aria-label="Empty"></button>
          </fui-swatch-picker-row>
        </fui-swatch-picker>
      `,
    })
    class HostComponent {
      readonly selected = signal('r0c0');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const grid = root.querySelector('[role="grid"]') as HTMLElement;
    const rows = Array.from(root.querySelectorAll<HTMLElement>('[role="row"]'));
    const cells = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="gridcell"]'));

    expect(grid).not.toBeNull();
    expect(rows.length).toBe(2);
    expect(cells.length).toBe(4);
    expect(cells[0].getAttribute('aria-selected')).toBe('true');
    expect(cells[0].getAttribute('aria-checked')).toBeNull();
    expect(cells[3].classList.contains('fui-empty-swatch')).toBe(true);

    // ArrowDown moves from r0c0 to r1c0
    cells[0].focus();
    cells[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(document.activeElement).toBe(cells[2]);

    // ArrowRight moves to empty swatch (r1c1)
    cells[2].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(document.activeElement).toBe(cells[3]);

    // ArrowUp moves to r0c1
    cells[3].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(document.activeElement).toBe(cells[1]);
  });

  it('supports FuiImageSwatch selection and background image', async () => {
    @Component({
      imports: [FuiSwatchPicker, FuiImageSwatch],
      template: `
        <fui-swatch-picker [(value)]="selected" aria-label="Patterns">
          <button
            fuiImageSwatch
            src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>"
            value="p1"
            aria-label="Pattern 1"
          ></button>
          <button
            fuiImageSwatch
            src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>"
            value="p2"
            aria-label="Pattern 2"
          ></button>
        </fui-swatch-picker>
      `,
    })
    class HostComponent {
      readonly selected = signal('p1');
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
        'button[fuiImageSwatch]',
      ),
    );
    expect(buttons[0].getAttribute('aria-checked')).toBe('true');
    expect(buttons[0].style.backgroundImage).toContain('data:image/svg+xml');

    buttons[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toBe('p2');
    expect(buttons[1].getAttribute('aria-checked')).toBe('true');
  });

  it('syncs with Signal Forms ([formField]) and <fui-field>', async () => {
    @Component({
      imports: [FuiField, FuiSwatchPicker, FuiColorSwatch, FormField],
      template: `
        <fui-field
          label="Accent"
          required
          [validationState]="f.accent().touched() && f.accent().invalid() ? 'error' : 'none'"
          [validationMessage]="
            f.accent().touched() && f.accent().invalid()
              ? f.accent().errors()[0]?.message
              : undefined
          "
        >
          <fui-swatch-picker [formField]="f.accent">
            <button fuiColorSwatch color="#c50f1f" value="red" aria-label="Red"></button>
            <button fuiColorSwatch color="#0078d4" value="blue" aria-label="Blue"></button>
          </fui-swatch-picker>
        </fui-field>
        <fui-swatch-picker [formField]="f.locked" aria-label="Locked">
          <button fuiColorSwatch color="#107c10" value="green" aria-label="Green"></button>
        </fui-swatch-picker>
        <fui-swatch-picker [formField]="f.frozen" aria-label="Frozen">
          <button fuiColorSwatch color="#ffb900" value="yellow" aria-label="Yellow"></button>
        </fui-swatch-picker>
      `,
    })
    class HostComponent {
      readonly model = signal({ accent: '', locked: 'green', frozen: 'yellow' });
      readonly f = form(this.model, (p) => {
        required(p.accent, { message: 'Select a color.' });
        disabled(p.locked);
        readonly(p.frozen);
      });
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const groups = Array.from(root.querySelectorAll<HTMLElement>('[role="radiogroup"]'));
    const [accentGroup, lockedGroup, frozenGroup] = groups;

    expect(accentGroup.getAttribute('aria-labelledby')).toBeTruthy();
    expect(accentGroup.getAttribute('aria-required')).toBe('true');
    expect(lockedGroup.getAttribute('aria-disabled')).toBe('true');
    expect(frozenGroup.getAttribute('aria-readonly')).toBe('true');

    accentGroup.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
    await fixture.whenStable();
    expect(fixture.componentInstance.f.accent().touched()).toBe(true);
    expect(accentGroup.getAttribute('aria-invalid')).toBe('true');

    const blueBtn = accentGroup.querySelectorAll<HTMLButtonElement>('button')[1];
    blueBtn.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().accent).toBe('blue');
    expect(accentGroup.getAttribute('aria-invalid')).toBeNull();

    // Readonly blocks selection
    frozenGroup.querySelector<HTMLButtonElement>('button')!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().frozen).toBe('yellow');
  });

  it('renders safely on the server (SSR)', async () => {
    @Component({
      selector: 'app-ssr-swatch-picker',
      imports: [FuiSwatchPicker, FuiColorSwatch],
      template: `
        <fui-swatch-picker value="blue" aria-label="SSR Swatches">
          <button fuiColorSwatch color="#0078d4" value="blue" aria-label="Blue"></button>
        </fui-swatch-picker>
      `,
    })
    class SsrHost {}

    const html = await renderApplication(
      (context) =>
        bootstrapApplication(SsrHost, { providers: [provideServerRendering()] }, context),
      { document: '<app-ssr-swatch-picker></app-ssr-swatch-picker>' },
    );

    expect(html).toContain('fui-swatch-picker');
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('fui-color-swatch');
  });
});
