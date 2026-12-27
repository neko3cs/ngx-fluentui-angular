import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { afterEach, describe, expect, it } from 'vitest';
import {
  FuiTeachingPopover,
  type FuiTeachingPopoverAppearance,
  FuiTeachingPopoverBody,
  FuiTeachingPopoverCarousel,
  FuiTeachingPopoverCarouselCard,
  FuiTeachingPopoverCarouselFooter,
  FuiTeachingPopoverCarouselNav,
  FuiTeachingPopoverCarouselPageCount,
  FuiTeachingPopoverFooter,
  FuiTeachingPopoverHeader,
  type FuiTeachingPopoverMediaLength,
  FuiTeachingPopoverSurface,
  FuiTeachingPopoverTitle,
  FuiTeachingPopoverTrigger,
} from '../public-api';

@Component({
  imports: [
    FuiTeachingPopover,
    FuiTeachingPopoverTrigger,
    FuiTeachingPopoverSurface,
    FuiTeachingPopoverHeader,
    FuiTeachingPopoverTitle,
    FuiTeachingPopoverBody,
    FuiTeachingPopoverFooter,
  ],
  template: `
    <fui-teaching-popover [(open)]="open" [appearance]="appearance()">
      <button type="button" fuiTeachingPopoverTrigger class="trigger-btn">Open Tips</button>
      <ng-template fuiTeachingPopoverSurface aria-label="Feature tip">
        <fui-teaching-popover-header>Tips</fui-teaching-popover-header>
        <fui-teaching-popover-title>New Feature</fui-teaching-popover-title>
        <fui-teaching-popover-body [mediaLength]="mediaLength()">
          <div fuiTeachingPopoverMedia class="test-media">Media</div>
          Explore the new feature.
        </fui-teaching-popover-body>
        <fui-teaching-popover-footer
          primary="Got it"
          secondary="Learn more"
          (secondaryClick)="secondaryClicks = secondaryClicks + 1"
        />
      </ng-template>
    </fui-teaching-popover>
  `,
})
class BasicTeachingPopoverHost {
  readonly open = signal(false);
  readonly appearance = signal<FuiTeachingPopoverAppearance>('normal');
  readonly mediaLength = signal<FuiTeachingPopoverMediaLength>('medium');
  secondaryClicks = 0;
}

@Component({
  imports: [
    FuiTeachingPopover,
    FuiTeachingPopoverTrigger,
    FuiTeachingPopoverSurface,
    FuiTeachingPopoverHeader,
    FuiTeachingPopoverTitle,
    FuiTeachingPopoverBody,
    FuiTeachingPopoverCarousel,
    FuiTeachingPopoverCarouselCard,
    FuiTeachingPopoverCarouselFooter,
    FuiTeachingPopoverCarouselNav,
    FuiTeachingPopoverCarouselPageCount,
  ],
  template: `
    <fui-teaching-popover [(open)]="open" [appearance]="appearance()">
      <button type="button" fuiTeachingPopoverTrigger class="carousel-trigger">Start Tour</button>
      <ng-template fuiTeachingPopoverSurface aria-label="Onboarding tour">
        <fui-teaching-popover-header>Walkthrough</fui-teaching-popover-header>
        <fui-teaching-popover-carousel [(value)]="step" (finish)="finishCount = finishCount + 1">
          <fui-teaching-popover-carousel-card value="step-1">
            <fui-teaching-popover-title>Step 1</fui-teaching-popover-title>
            <fui-teaching-popover-body>First step body</fui-teaching-popover-body>
          </fui-teaching-popover-carousel-card>
          <fui-teaching-popover-carousel-card value="step-2">
            <fui-teaching-popover-title>Step 2</fui-teaching-popover-title>
            <fui-teaching-popover-body>Second step body</fui-teaching-popover-body>
          </fui-teaching-popover-carousel-card>
          <fui-teaching-popover-carousel-card value="step-3">
            <fui-teaching-popover-title>Step 3</fui-teaching-popover-title>
            <fui-teaching-popover-body>Third step body</fui-teaching-popover-body>
          </fui-teaching-popover-carousel-card>

          <fui-teaching-popover-carousel-footer
            initialStepText="Skip"
            finalStepText="Done"
            previousText="Back"
            nextText="Next"
          >
            @if (showPageCount()) {
              <fui-teaching-popover-carousel-page-count />
            } @else {
              <fui-teaching-popover-carousel-nav />
            }
          </fui-teaching-popover-carousel-footer>
        </fui-teaching-popover-carousel>
      </ng-template>
    </fui-teaching-popover>
  `,
})
class CarouselTeachingPopoverHost {
  readonly open = signal(false);
  readonly appearance = signal<FuiTeachingPopoverAppearance>('normal');
  readonly step = signal<string | undefined>('step-1');
  readonly showPageCount = signal(false);
  finishCount = 0;
}

@Component({
  selector: 'app-ssr-teaching-popover',
  imports: [
    FuiTeachingPopover,
    FuiTeachingPopoverTrigger,
    FuiTeachingPopoverSurface,
    FuiTeachingPopoverHeader,
    FuiTeachingPopoverTitle,
    FuiTeachingPopoverBody,
    FuiTeachingPopoverFooter,
  ],
  template: `
    <fui-teaching-popover>
      <button type="button" fuiTeachingPopoverTrigger>SSR Trigger</button>
      <ng-template fuiTeachingPopoverSurface>
        <fui-teaching-popover-header>Tips</fui-teaching-popover-header>
        <fui-teaching-popover-title>Title</fui-teaching-popover-title>
        <fui-teaching-popover-body>Body</fui-teaching-popover-body>
        <fui-teaching-popover-footer primary="Got it" />
      </ng-template>
    </fui-teaching-popover>
  `,
})
class SsrTeachingPopoverApp {}

describe('FuiTeachingPopover', () => {
  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => {
      el.innerHTML = '';
    });
  });

  it('opens on trigger click, applies mediaLength and brand classes, and closes on dismiss or primary', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(BasicTeachingPopoverHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const trigger = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.trigger-btn',
    )!;

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    trigger.click();
    fixture.detectChanges();

    expect(host.open()).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    const surface = document.querySelector('.fui-teaching-popover-surface')!;
    expect(surface).not.toBeNull();
    expect(surface.querySelector('.fui-teaching-popover-body__media--medium')).not.toBeNull();

    // Switch mediaLength and appearance="brand"
    host.mediaLength.set('tall');
    host.appearance.set('brand');
    fixture.detectChanges();
    expect(surface.classList.contains('fui-teaching-popover-surface--brand')).toBe(true);
    expect(surface.querySelector('.fui-teaching-popover-body__media--tall')).not.toBeNull();

    // Secondary click emits without closing
    const footerButtons = Array.from(
      surface.querySelectorAll<HTMLButtonElement>('.fui-teaching-popover-footer__button'),
    );
    expect(footerButtons.map((b) => b.textContent?.trim())).toEqual(['Learn more', 'Got it']);
    footerButtons[0].click();
    fixture.detectChanges();
    expect(host.secondaryClicks).toBe(1);
    expect(host.open()).toBe(true);

    // Primary click closes popover
    footerButtons[1].click();
    fixture.detectChanges();
    expect(host.open()).toBe(false);

    // Re-open and close via header dismiss button
    trigger.click();
    fixture.detectChanges();
    expect(host.open()).toBe(true);
    document.querySelector<HTMLButtonElement>('.fui-teaching-popover__dismiss-button')!.click();
    fixture.detectChanges();
    expect(host.open()).toBe(false);
  });

  it('switches initialStepText / finalStepText across carousel steps and closes on finish', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(CarouselTeachingPopoverHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const trigger = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.carousel-trigger',
    )!;

    trigger.click();
    fixture.detectChanges();

    const getFooterButtons = () =>
      Array.from(
        document.querySelectorAll<HTMLButtonElement>(
          '.fui-teaching-popover-carousel-footer-button',
        ),
      );
    const getCards = () =>
      Array.from(document.querySelectorAll<HTMLElement>('fui-teaching-popover-carousel-card'));

    // Step 1: initialStepText ("Skip") and nextText ("Next")
    expect(getFooterButtons().map((b) => b.textContent?.trim())).toEqual(['Skip', 'Next']);
    expect(getCards()[0].hidden).toBe(false);
    expect(getCards()[1].hidden).toBe(true);

    // Clicking "Skip" on step 1 finishes & closes
    getFooterButtons()[0].click();
    fixture.detectChanges();
    expect(host.finishCount).toBe(1);
    expect(host.open()).toBe(false);

    // Re-open and step through 1 -> 2 -> 3 -> Done
    trigger.click();
    fixture.detectChanges();
    getFooterButtons()[1].click();
    fixture.detectChanges();

    expect(host.step()).toBe('step-2');
    expect(getFooterButtons().map((b) => b.textContent?.trim())).toEqual(['Back', 'Next']);
    expect(getCards()[1].hidden).toBe(false);

    // Switch to page count indicator and verify "2 of 3"
    host.showPageCount.set(true);
    fixture.detectChanges();
    expect(
      document.querySelector('fui-teaching-popover-carousel-page-count')?.textContent?.trim(),
    ).toBe('2 of 3');

    // Advance to final step -> next button displays finalStepText ("Done")
    getFooterButtons()[1].click();
    fixture.detectChanges();
    expect(host.step()).toBe('step-3');
    expect(getFooterButtons().map((b) => b.textContent?.trim())).toEqual(['Back', 'Done']);

    // Clicking "Done" on final step emits finish and closes popover
    getFooterButtons()[1].click();
    fixture.detectChanges();
    expect(host.finishCount).toBe(2);
    expect(host.open()).toBe(false);
  });

  it('supports keyboard arrow navigation on FuiTeachingPopoverCarouselNav', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(CarouselTeachingPopoverHost);
    fixture.detectChanges();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.carousel-trigger',
    )!;

    trigger.click();
    fixture.detectChanges();

    const tabs = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.fui-teaching-popover-carousel-nav-button'),
    );
    expect(tabs.length).toBe(3);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');

    tabs[0].focus();
    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(tabs[1]);

    tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(tabs[2]);

    tabs[2].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.step()).toBe('step-3');
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
  });

  it('renders cleanly under SSR', async () => {
    const html = await renderApplication(
      (context) =>
        bootstrapApplication(
          SsrTeachingPopoverApp,
          { providers: [provideZonelessChangeDetection(), provideServerRendering()] },
          context,
        ),
      { document: '<app-ssr-teaching-popover></app-ssr-teaching-popover>' },
    );

    expect(html).toContain('fui-teaching-popover');
    expect(html).toContain('SSR Trigger');
    expect(html).toContain('aria-expanded="false"');
  });
});
