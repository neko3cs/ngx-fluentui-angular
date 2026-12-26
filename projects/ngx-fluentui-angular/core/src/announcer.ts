import { FuiIdGenerator } from './id-generator';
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
  private readonly ids = inject(FuiIdGenerator);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private owner: Element | null = null;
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
    this.clearOwner();
    clearTimeout(this.timer);
    this.regions.forEach((region) => region.remove());
  }

  private clearOwner(): void {
    if (!this.owner) return;
    const ids = new Set([...this.regions.values()].map((r) => r.id));
    const remaining = this.owner
      .getAttribute('aria-owns')
      ?.split(/\s+/)
      .filter((id) => !ids.has(id))
      .join(' ');
    if (remaining) this.owner.setAttribute('aria-owns', remaining);
    else this.owner.removeAttribute('aria-owns');
    this.owner = null;
  }
  private showNext(): void {
    this.clearOwner();
    this.regions.forEach((region) => (region.textContent = ''));
    const assertive = this.queue.findIndex((item) => item.politeness === 'assertive');
    const [next] = this.queue.splice(Math.max(0, assertive), 1);
    if (!next) {
      this.timer = undefined;
      return;
    }
    const region = this.regions.get(next.politeness)!;
    // Expose the live region to assistive technology scoped to a modal.
    const modals = Array.from(this.document.querySelectorAll('[aria-modal="true"]'));
    // The order in the DOM is not the one on the screen when a kept dialog is opened again.
    const active =
      modals.filter((modal) => modal.contains(this.document.activeElement)).at(-1) ?? modals.at(-1);
    if (active) {
      this.owner = active;
      const owns = new Set(active.getAttribute('aria-owns')?.split(/\s+/).filter(Boolean));
      owns.add(region.id);
      active.setAttribute('aria-owns', [...owns].join(' '));
    }
    region.textContent = next.message;
    this.timer = setTimeout(() => this.showNext(), MESSAGE_DURATION_MS);
  }

  private createRegions(): void {
    if (this.regions.size > 0) {
      return;
    }
    for (const politeness of ['assertive', 'polite'] as const) {
      const region = this.document.createElement('div');
      region.id = this.ids.next('announcer');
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
