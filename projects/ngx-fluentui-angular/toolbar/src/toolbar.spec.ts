import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { describe, expect, it } from 'vitest';
import {
  FuiToolbar,
  FuiToolbarButton,
  type FuiToolbarCheckedValueChangeEvent,
  type FuiToolbarCheckedValues,
  FuiToolbarDivider,
  FuiToolbarGroup,
  FuiToolbarRadioButton,
  FuiToolbarRadioGroup,
  type FuiToolbarSize,
  FuiToolbarToggleButton,
} from '../public-api';

@Component({
  imports: [
    FuiToolbar,
    FuiToolbarButton,
    FuiToolbarToggleButton,
    FuiToolbarRadioButton,
    FuiToolbarRadioGroup,
    FuiToolbarGroup,
    FuiToolbarDivider,
  ],
  template: `
    <fui-toolbar
      [size]="size()"
      [vertical]="vertical()"
      [(checkedValues)]="checkedValues"
      (checkedValueChange)="onCheckedChange($event)"
      aria-label="Formatting"
    >
      <button fuiToolbarButton type="button" appearance="primary">Save</button>
      <button fuiToolbarButton type="button" disabled>Disabled</button>
      <button fuiToolbarButton type="button" disabledFocusable>DisabledFocusable</button>
      <fui-toolbar-divider />
      <fui-toolbar-group>
        <button fuiToolbarToggleButton name="textOptions" value="bold">Bold</button>
        <button fuiToolbarToggleButton name="textOptions" value="italic" disabledFocusable>
          Italic
        </button>
      </fui-toolbar-group>
      <fui-toolbar-divider />
      <fui-toolbar-radio-group aria-label="Alignment">
        <button fuiToolbarRadioButton name="align" value="left">Left</button>
        <button fuiToolbarRadioButton name="align" value="center">Center</button>
        <button fuiToolbarRadioButton name="align" value="right">Right</button>
      </fui-toolbar-radio-group>
    </fui-toolbar>
  `,
})
class ToolbarHost {
  readonly size = signal<FuiToolbarSize>('medium');
  readonly vertical = signal(false);
  readonly checkedValues = signal<FuiToolbarCheckedValues>({
    textOptions: ['bold'],
    align: ['left'],
  });
  readonly changes: FuiToolbarCheckedValueChangeEvent[] = [];

  onCheckedChange(event: FuiToolbarCheckedValueChangeEvent): void {
    this.changes.push(event);
  }
}

@Component({
  selector: 'app-ssr-toolbar',
  imports: [FuiToolbar, FuiToolbarButton, FuiToolbarDivider, FuiToolbarToggleButton],
  template: `
    <fui-toolbar aria-label="SSR Toolbar" [checkedValues]="{ format: ['bold'] }">
      <button fuiToolbarButton type="button">Cut</button>
      <fui-toolbar-divider />
      <button fuiToolbarToggleButton name="format" value="bold">Bold</button>
    </fui-toolbar>
  `,
})
class SsrToolbarApp {}

describe('FuiToolbar', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(ToolbarHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const toolbar = root.querySelector('fui-toolbar')!;
    const focusableButtons = () =>
      Array.from(
        root.querySelectorAll<HTMLButtonElement>('button.fui-toolbar-item:not(:disabled)'),
      );
    return { fixture, host: fixture.componentInstance, root, toolbar, focusableButtons };
  }

  it('sets role="toolbar", aria-orientation, and roving tabindex across focusable items', () => {
    const { fixture, toolbar, focusableButtons } = setup();
    expect(toolbar.getAttribute('role')).toBe('toolbar');
    expect(toolbar.getAttribute('aria-orientation')).toBe('horizontal');

    const btns = focusableButtons();
    // 7 focusable buttons (Disabled is skipped, DisabledFocusable & Italic disabledFocusable remain focusable)
    expect(btns.length).toBe(7);
    expect(btns[0].tabIndex).toBe(0);
    expect(btns.slice(1).every((b) => b.tabIndex === -1)).toBe(true);

    // ArrowRight moves focus from Save -> DisabledFocusable (skipping Disabled)
    btns[0].focus();
    btns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(btns[1]);
    expect(btns[0].tabIndex).toBe(-1);
    expect(btns[1].tabIndex).toBe(0);

    // End jumps to last, ArrowRight wraps to first
    btns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(btns[6]);
    btns[6].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(btns[0]);

    // ArrowLeft from first wraps to last
    btns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(document.activeElement).toBe(btns[6]);
  });

  it('supports vertical orientation arrow keys and divider orientation', () => {
    const { fixture, host, root, toolbar, focusableButtons } = setup();
    host.vertical.set(true);
    fixture.detectChanges();

    expect(toolbar.getAttribute('aria-orientation')).toBe('vertical');
    expect(root.querySelector('.fui-toolbar-divider--horizontal')).not.toBeNull();

    const btns = focusableButtons();
    btns[0].focus();
    btns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(btns[1]);

    btns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(btns[0]);
  });

  it('toggles checkedValues for toggle buttons and selects exclusively for radio buttons', () => {
    const { fixture, host, root } = setup();
    const boldBtn = Array.from(
      root.querySelectorAll<HTMLButtonElement>('button.fui-toolbar-toggle-button'),
    )[0];
    const italicBtn = Array.from(
      root.querySelectorAll<HTMLButtonElement>('button.fui-toolbar-toggle-button'),
    )[1];

    expect(boldBtn.getAttribute('aria-pressed')).toBe('true');
    boldBtn.click();
    fixture.detectChanges();
    expect(boldBtn.getAttribute('aria-pressed')).toBe('false');
    expect(host.checkedValues()['textOptions']).toEqual([]);

    // disabledFocusable toggle button does not toggle
    italicBtn.click();
    fixture.detectChanges();
    expect(italicBtn.getAttribute('aria-pressed')).toBe('false');
    expect(host.checkedValues()['textOptions']).toEqual([]);

    // Radio buttons select exclusively
    const radios = Array.from(
      root.querySelectorAll<HTMLButtonElement>('button.fui-toolbar-radio-button'),
    );
    expect(radios[0].getAttribute('aria-checked')).toBe('true');
    expect(radios[1].getAttribute('aria-checked')).toBe('false');

    radios[1].click();
    fixture.detectChanges();
    expect(radios[0].getAttribute('aria-checked')).toBe('false');
    expect(radios[1].getAttribute('aria-checked')).toBe('true');
    expect(host.checkedValues()['align']).toEqual(['center']);
  });

  it('renders cleanly under SSR', async () => {
    const html = await renderApplication(
      (context) =>
        bootstrapApplication(
          SsrToolbarApp,
          { providers: [provideZonelessChangeDetection(), provideServerRendering()] },
          context,
        ),
      { document: '<app-ssr-toolbar></app-ssr-toolbar>' },
    );

    expect(html).toContain('role="toolbar"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('Cut');
  });
});
