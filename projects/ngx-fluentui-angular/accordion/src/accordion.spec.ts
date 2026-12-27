import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { bootstrapApplication } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import {
  FuiAccordion,
  FuiAccordionHeader,
  type FuiAccordionHeaderExpandIconPosition,
  type FuiAccordionHeaderSize,
  FuiAccordionItem,
  type FuiAccordionNavigation,
  FuiAccordionPanel,
  type FuiAccordionToggleEvent,
} from '../public-api';

@Component({
  imports: [FuiAccordion, FuiAccordionItem, FuiAccordionHeader, FuiAccordionPanel],
  template: `
    <fui-accordion
      [(openItems)]="openItems"
      [multiple]="multiple()"
      [collapsible]="collapsible()"
      [navigation]="navigation()"
      (toggle)="onToggle($event)"
    >
      <fui-accordion-item value="1" [disabled]="disabledFirst()">
        <fui-accordion-header
          [size]="size()"
          [expandIconPosition]="expandIconPosition()"
          [inline]="inline()"
          [hideExpandIcon]="hideExpandIcon()"
        >
          @if (showIcon()) {
            <span fuiAccordionHeaderIcon class="test-icon">★</span>
          }
          @if (showCustomExpandIcon()) {
            <span fuiAccordionHeaderExpandIcon class="test-custom-expand">+</span>
          }
          Header 1
        </fui-accordion-header>
        <fui-accordion-panel>Panel 1</fui-accordion-panel>
      </fui-accordion-item>
      <fui-accordion-item value="2" [disabled]="disabledSecond()">
        <fui-accordion-header>Header 2</fui-accordion-header>
        <fui-accordion-panel>Panel 2</fui-accordion-panel>
      </fui-accordion-item>
      <fui-accordion-item value="3">
        <fui-accordion-header>Header 3</fui-accordion-header>
        <fui-accordion-panel>Panel 3</fui-accordion-panel>
      </fui-accordion-item>
    </fui-accordion>
  `,
})
class AccordionHost {
  readonly openItems = signal<readonly unknown[]>(['1']);
  readonly multiple = signal(false);
  readonly collapsible = signal(false);
  readonly navigation = signal<FuiAccordionNavigation | undefined>(undefined);
  readonly disabledFirst = signal(false);
  readonly disabledSecond = signal(false);
  readonly size = signal<FuiAccordionHeaderSize>('medium');
  readonly expandIconPosition = signal<FuiAccordionHeaderExpandIconPosition>('start');
  readonly inline = signal(false);
  readonly hideExpandIcon = signal(false);
  readonly showIcon = signal(false);
  readonly showCustomExpandIcon = signal(false);
  readonly toggles: FuiAccordionToggleEvent<unknown>[] = [];

  onToggle(event: FuiAccordionToggleEvent<unknown>): void {
    this.toggles.push(event);
  }
}

@Component({
  imports: [FuiAccordion, FuiAccordionItem, FuiAccordionHeader, FuiAccordionPanel],
  template: `
    <fui-accordion [(openItems)]="outerOpen" navigation="linear">
      <fui-accordion-item value="outer-1">
        <fui-accordion-header>Outer 1</fui-accordion-header>
        <fui-accordion-panel>
          <fui-accordion [(openItems)]="innerOpen" navigation="circular" collapsible>
            <fui-accordion-item value="inner-1">
              <fui-accordion-header>Inner 1</fui-accordion-header>
              <fui-accordion-panel>Inner Panel 1</fui-accordion-panel>
            </fui-accordion-item>
            <fui-accordion-item value="inner-2">
              <fui-accordion-header>Inner 2</fui-accordion-header>
              <fui-accordion-panel>Inner Panel 2</fui-accordion-panel>
            </fui-accordion-item>
          </fui-accordion>
        </fui-accordion-panel>
      </fui-accordion-item>
      <fui-accordion-item value="outer-2">
        <fui-accordion-header>Outer 2</fui-accordion-header>
        <fui-accordion-panel>Outer Panel 2</fui-accordion-panel>
      </fui-accordion-item>
    </fui-accordion>
  `,
})
class NestedAccordionHost {
  readonly outerOpen = signal<readonly unknown[]>(['outer-1']);
  readonly innerOpen = signal<readonly unknown[]>(['inner-1']);
}

@Component({
  selector: 'app-ssr-accordion',
  imports: [FuiAccordion, FuiAccordionItem, FuiAccordionHeader, FuiAccordionPanel],
  template: `
    <fui-accordion [openItems]="['1']" collapsible>
      <fui-accordion-item value="1">
        <fui-accordion-header>SSR Header 1</fui-accordion-header>
        <fui-accordion-panel>SSR Panel 1</fui-accordion-panel>
      </fui-accordion-item>
      <fui-accordion-item value="2">
        <fui-accordion-header>SSR Header 2</fui-accordion-header>
        <fui-accordion-panel>SSR Panel 2</fui-accordion-panel>
      </fui-accordion-item>
    </fui-accordion>
  `,
})
class SsrAccordionApp {}

describe('FuiAccordion', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(AccordionHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const buttons = () =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('button.fui-accordion-header__button'));
    const panels = () => Array.from(root.querySelectorAll<HTMLElement>('fui-accordion-panel'));
    return { fixture, host: fixture.componentInstance, root, buttons, panels };
  }

  it('wires aria-expanded, aria-controls, and panel visibility', () => {
    const { buttons, panels } = setup();
    const btns = buttons();
    const pnls = panels();

    expect(btns.length).toBe(3);
    expect(pnls.length).toBe(3);

    expect(btns[0].getAttribute('aria-expanded')).toBe('true');
    expect(btns[0].getAttribute('aria-controls')).toBe(pnls[0].id);
    expect(pnls[0].getAttribute('aria-labelledby')).toBe(btns[0].id);
    expect(pnls[0].hidden).toBe(false);
    expect(pnls[0].hasAttribute('inert')).toBe(false);

    expect(btns[1].getAttribute('aria-expanded')).toBe('false');
    expect(btns[1].getAttribute('aria-controls')).toBe(pnls[1].id);
    expect(pnls[1].hidden).toBe(true);
    expect(pnls[1].hasAttribute('inert')).toBe(true);
  });

  it('switches open item in single mode and prevents collapsing the last open item when not collapsible', () => {
    const { fixture, host, buttons, panels } = setup();

    // Single open item when !collapsible has aria-disabled="true" (disabledFocusable)
    expect(buttons()[0].getAttribute('aria-disabled')).toBe('true');
    expect(buttons()[0].disabled).toBe(false);

    buttons()[0].click();
    fixture.detectChanges();
    expect(host.openItems()).toEqual(['1']);
    expect(host.toggles.length).toBe(0);

    // Clicking item 2 opens 2 and closes 1
    buttons()[1].click();
    fixture.detectChanges();
    expect(host.openItems()).toEqual(['2']);
    expect(host.toggles.length).toBe(1);
    expect(host.toggles[0].value).toBe('2');
    expect(host.toggles[0].openItems).toEqual(['2']);
    expect(panels()[0].hidden).toBe(true);
    expect(panels()[1].hidden).toBe(false);
    expect(buttons()[0].getAttribute('aria-disabled')).toBeNull();
    expect(buttons()[1].getAttribute('aria-disabled')).toBe('true');
  });

  it('allows collapsing all items when collapsible is true', () => {
    const { fixture, host, buttons, panels } = setup();
    host.collapsible.set(true);
    fixture.detectChanges();

    expect(buttons()[0].getAttribute('aria-disabled')).toBeNull();
    buttons()[0].click();
    fixture.detectChanges();

    expect(host.openItems()).toEqual([]);
    expect(panels()[0].hidden).toBe(true);
    expect(buttons()[0].getAttribute('aria-expanded')).toBe('false');
  });

  it('supports multiple open items with and without collapsible', () => {
    const { fixture, host, buttons, panels } = setup();
    host.multiple.set(true);
    fixture.detectChanges();

    buttons()[1].click();
    fixture.detectChanges();
    expect(host.openItems()).toEqual(['1', '2']);
    expect(panels()[0].hidden).toBe(false);
    expect(panels()[1].hidden).toBe(false);
    // Neither is disabledFocusable when 2 items are open
    expect(buttons()[0].getAttribute('aria-disabled')).toBeNull();
    expect(buttons()[1].getAttribute('aria-disabled')).toBeNull();

    // Closing item 1 leaves item 2 open and disabledFocusable
    buttons()[0].click();
    fixture.detectChanges();
    expect(host.openItems()).toEqual(['2']);
    expect(buttons()[1].getAttribute('aria-disabled')).toBe('true');

    // Enabling collapsible lets item 2 close as well
    host.collapsible.set(true);
    fixture.detectChanges();
    buttons()[1].click();
    fixture.detectChanges();
    expect(host.openItems()).toEqual([]);
  });

  it('respects disabled on AccordionItem', () => {
    const { fixture, host, buttons } = setup();
    host.disabledSecond.set(true);
    fixture.detectChanges();

    expect(buttons()[1].disabled).toBe(true);
    buttons()[1].click();
    fixture.detectChanges();
    expect(host.openItems()).toEqual(['1']);
  });

  it('supports linear arrow-key navigation and skips disabled items', () => {
    const { fixture, host, buttons } = setup();
    host.navigation.set('linear');
    host.disabledSecond.set(true);
    fixture.detectChanges();

    const btns = buttons();
    btns[0].focus();
    expect(document.activeElement).toBe(btns[0]);

    // ArrowDown skips disabled item 2 -> focuses item 3
    btns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(btns[2]);

    // ArrowDown at last stays on last in linear mode
    btns[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(btns[2]);

    // Home jumps to first, End jumps to last
    btns[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).toBe(btns[0]);

    btns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(btns[2]);

    // ArrowUp skips disabled item 2 -> back to item 1
    btns[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(btns[0]);
  });

  it('supports circular arrow-key navigation', () => {
    const { fixture, host, buttons } = setup();
    host.navigation.set('circular');
    fixture.detectChanges();

    const btns = buttons();
    btns[0].focus();

    // ArrowUp from first wraps to last
    btns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(btns[2]);

    // ArrowDown from last wraps to first
    btns[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(btns[0]);
  });

  it('isolates arrow-key navigation in nested accordions', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(NestedAccordionHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const allButtons = Array.from(
      root.querySelectorAll<HTMLButtonElement>('button.fui-accordion-header__button'),
    );
    const [outer1, inner1, inner2, outer2] = allButtons;

    outer1.focus();
    outer1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(outer2);

    inner1.focus();
    inner1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(inner2);
  });

  it('applies size, expandIconPosition, inline, icon, and custom expand icon', () => {
    const { fixture, host, root, buttons } = setup();
    host.size.set('large');
    host.expandIconPosition.set('end');
    host.inline.set(true);
    host.showIcon.set(true);
    fixture.detectChanges();

    const header = root.querySelector('fui-accordion-header') as HTMLElement;
    const btn = buttons()[0];
    const chevron = btn.querySelector<SVGElement>('.fui-accordion-header__chevron');

    expect(header.classList.contains('fui-accordion-header--inline')).toBe(true);
    expect(btn.classList.contains('fui-accordion-header__button--large')).toBe(true);
    expect(btn.classList.contains('fui-accordion-header__button--expand-end')).toBe(true);
    expect(btn.classList.contains('fui-accordion-header__button--inline')).toBe(true);
    expect(btn.querySelector('.test-icon')?.textContent).toBe('★');
    // Open + expandIconPosition="end" -> -90deg
    expect(chevron?.style.transform).toBe('rotate(-90deg)');

    // Close item 1 via item 2 -> closed + end -> 90deg
    buttons()[1].click();
    fixture.detectChanges();
    expect(chevron?.style.transform).toBe('rotate(90deg)');

    // Custom expand icon projection
    host.showCustomExpandIcon.set(true);
    fixture.detectChanges();
    expect(btn.querySelector('.test-custom-expand')?.textContent).toBe('+');

    // hideExpandIcon removes expand icon slot
    host.hideExpandIcon.set(true);
    fixture.detectChanges();
    expect(btn.querySelector('.fui-accordion-header__expand-icon')).toBeNull();
  });

  it('renders cleanly under SSR', async () => {
    const html = await renderApplication(
      (context) =>
        bootstrapApplication(
          SsrAccordionApp,
          { providers: [provideZonelessChangeDetection(), provideServerRendering()] },
          context,
        ),
      { document: '<app-ssr-accordion></app-ssr-accordion>' },
    );

    expect(html).toContain('fui-accordion');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('SSR Header 1');
    expect(html).toContain('SSR Panel 1');
  });
});
