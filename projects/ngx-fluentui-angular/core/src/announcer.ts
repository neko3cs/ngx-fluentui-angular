import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, type OnDestroy, PLATFORM_ID, inject } from '@angular/core';

/** Urgency of a live region announcement. */
export type FuiPoliteness = 'polite' | 'assertive';

/** How long a message stays in the live region before the next one replaces it. */
const MESSAGE_DURATION_MS = 500;
/** Screen readers miss text that is set together with the insertion of the live region. */
const INITIAL_DELAY_MS = 100;

/**
 * Announces messages through visually hidden live regions. Unlike the CDK `LiveAnnouncer`, messages
 * sent in quick succession are queued (assertive ones first) instead of replacing each other.
 * @internal
 */
@Injectable({ providedIn: 'root' })
export class FuiAnnouncer implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly regions = new Map<FuiPoliteness, HTMLElement>();
  private readonly queue: { message: string; politeness: FuiPoliteness }[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;

  announce(message: string, politeness: FuiPoliteness): void {
    const text = message.replace(/\s+/g, ' ').trim();
    if (!this.isBrowser || !text) {
      return;
    }
    this.queue.push({ message: text, politeness });
    if (this.timer === undefined) {
      this.createRegions();
      this.timer = setTimeout(() => this.showNext(), INITIAL_DELAY_MS);
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    this.regions.forEach((region) => region.remove());
  }

  private showNext(): void {
    this.regions.forEach((region) => (region.textContent = ''));
    const assertive = this.queue.findIndex((item) => item.politeness === 'assertive');
    const [next] = this.queue.splice(Math.max(0, assertive), 1);
    if (!next) {
      this.timer = undefined;
      return;
    }
    this.regions.get(next.politeness)!.textContent = next.message;
    this.timer = setTimeout(() => this.showNext(), MESSAGE_DURATION_MS);
  }

  private createRegions(): void {
    if (this.regions.size > 0) {
      return;
    }
    for (const politeness of ['assertive', 'polite'] as const) {
      const region = this.document.createElement('div');
      region.className = 'fui-announcer';
      region.setAttribute('aria-live', politeness);
      region.setAttribute('aria-atomic', 'true');
      region.style.cssText =
        'position:absolute;top:0;width:1px;height:1px;margin:-1px;overflow:hidden;' +
        'clip-path:inset(50%);white-space:nowrap';
      this.document.body.appendChild(region);
      this.regions.set(politeness, region);
    }
  }
}
