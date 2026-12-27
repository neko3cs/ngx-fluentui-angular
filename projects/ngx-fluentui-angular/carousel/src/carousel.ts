import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { FuiAnnouncer } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FUI_CAROUSEL_CONTEXT,
  type FuiCarouselAlign,
  type FuiCarouselAnnouncement,
  type FuiCarouselAppearance,
  type FuiCarouselButtonNavType,
  type FuiCarouselChangeType,
  type FuiCarouselContext,
  type FuiCarouselGroupSize,
  type FuiCarouselIndexChangeEvent,
  type FuiCarouselMotion,
} from './carousel-context';

/**
 * Fluent 2 Carousel following `@fluentui/react-carousel` v9.
 *
 * Manages active slide/page index, circular wrapping, group sizing, pointer drag state,
 * autoplay with hover/focus/reduced-motion pausing, and polite ARIA live announcements.
 */
@Component({
  selector: 'fui-carousel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './carousel.css',
  templateUrl: './carousel.html',
  providers: [
    {
      provide: FUI_CAROUSEL_CONTEXT,
      useFactory: (): FuiCarouselContext => {
        const carousel = inject(FuiCarousel);
        return {
          activeIndex: carousel.clampedActiveIndex,
          totalPages: carousel.totalPages,
          totalSlides: carousel.totalSlides,
          groupIndexList: carousel.groupIndexList,
          appearance: carousel.appearance,
          align: carousel.align,
          circular: carousel.circular,
          draggable: carousel.draggable,
          whitespace: carousel.whitespace,
          motion: carousel.motion,
          autoplay: carousel.autoplayEnabled,
          prefersReducedMotion: carousel.prefersReducedMotion,
          dragOffsetPx: carousel.dragOffsetPx,
          isDragging: carousel.isDragging,
          selectPageByIndex: (index, type, event) => carousel.selectPageByIndex(index, type, event),
          selectPageByDirection: (direction, event) =>
            carousel.selectPageByDirection(direction, event),
          selectPageByCardId: (cardId, event) => carousel.selectPageByCardId(cardId, event),
          setAutoplay: (enabled) => carousel.setAutoplay(enabled),
          resetAutoplay: () => carousel.resetAutoplay(),
          setDragState: (offsetPx, dragging) => carousel.setDragState(offsetPx, dragging),
          registerCard: (id) => carousel.registerCard(id),
          unregisterCard: (id) => carousel.unregisterCard(id),
          isCardVisible: (cardId) => carousel.isCardVisible(cardId),
          getSlideIdsForPage: (pageIndex) => carousel.getSlideIdsForPage(pageIndex),
          focusOppositeNavButton: (sourceButton) => carousel.focusOppositeNavButton(sourceButton),
        };
      },
    },
  ],
  host: {
    class: 'fui-carousel',
    role: 'region',
    'aria-roledescription': 'carousel',
    '[class.fui-carousel--elevated]': "appearance() === 'elevated'",
    '[class.fui-carousel--reduced-motion]': 'prefersReducedMotion()',
    '(pointerenter)': 'onPointerEnter()',
    '(pointerleave)': 'onPointerLeave()',
    '(focusin)': 'onFocusIn()',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class FuiCarousel {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly announcer = inject(FuiAnnouncer);

  /** Currently active page index. Supports two-way binding via `[(activeIndex)]`. */
  readonly activeIndex = model(0);

  /** Slide alignment within the viewport (`'start' | 'center' | 'end'`). Defaults to `'center'`. */
  readonly align = input<FuiCarouselAlign>('center');

  /** Visual appearance (`'flat' | 'elevated'`). Defaults to `'flat'`. */
  readonly appearance = input<FuiCarouselAppearance>('flat');

  /** Enables infinite circular wrapping at the first and last slide. */
  readonly circular = input(false, { transform: booleanAttribute });

  /** Number of slides per page, or `'auto'` (1 per page). Defaults to `'auto'`. */
  readonly groupSize = input<FuiCarouselGroupSize>('auto');

  /** Enables pointer drag gestures on the viewport. */
  readonly draggable = input(false, { transform: booleanAttribute });

  /** Allows trailing whitespace when slides do not fill the viewport. */
  readonly whitespace = input(false, { transform: booleanAttribute });

  /** Slide transition style (`'slide' | 'fade'`). Defaults to `'slide'`. */
  readonly motion = input<FuiCarouselMotion>('slide');

  /** Interval in milliseconds between automatic slide advances when autoplay is enabled. Defaults to `4000`. */
  readonly autoplayInterval = input(4000, { transform: numberAttribute });

  /** Custom formatter for polite ARIA live announcements when the active slide changes. */
  readonly announcement = input<FuiCarouselAnnouncement | undefined>(undefined);

  /** Emits detailed metadata whenever the active page index changes. */
  readonly indexChange = output<FuiCarouselIndexChangeEvent>();

  private readonly cardIds = signal<readonly string[]>([]);
  private readonly hovered = signal(false);
  private readonly focused = signal(false);
  private readonly autoplayResetCounter = signal(0);
  private lastAnnouncedText = '';
  private announcementInitialized = false;

  /** @internal */
  readonly autoplayEnabled = signal(false);

  /** @internal */
  readonly prefersReducedMotion = signal(false);

  /** @internal */
  readonly dragOffsetPx = signal(0);

  /** @internal */
  readonly isDragging = signal(false);

  /** @internal */
  readonly totalSlides = computed(() => this.cardIds().length);

  /** @internal */
  readonly groupIndexList = computed<readonly (readonly number[])[]>(() => {
    const count = this.cardIds().length;
    if (count === 0) {
      return [];
    }
    const rawGroup = this.groupSize();
    const size = typeof rawGroup === 'number' && rawGroup > 0 ? Math.floor(rawGroup) : 1;
    const groups: number[][] = [];
    for (let i = 0; i < count; i += size) {
      const group: number[] = [];
      for (let j = i; j < Math.min(i + size, count); j++) {
        group.push(j);
      }
      groups.push(group);
    }
    return groups;
  });

  /** @internal */
  readonly totalPages = computed(() => this.groupIndexList().length);

  /** @internal */
  readonly clampedActiveIndex = computed(() => {
    const pages = this.totalPages();
    const raw = this.activeIndex();
    if (pages <= 0) {
      return Math.max(0, raw);
    }
    return Math.min(Math.max(0, raw), pages - 1);
  });

  constructor() {
    if (isPlatformBrowser(this.platformId) && typeof window.matchMedia === 'function') {
      const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.prefersReducedMotion.set(mql.matches);
      const onChange = (event: MediaQueryListEvent) => {
        this.prefersReducedMotion.set(event.matches);
      };
      mql.addEventListener?.('change', onChange);
      this.destroyRef.onDestroy(() => {
        mql.removeEventListener?.('change', onChange);
      });
    }

    // Autoplay loop: pauses on hover, focus-within, or prefers-reduced-motion
    effect((onCleanup) => {
      const enabled = this.autoplayEnabled();
      const interval = this.autoplayInterval();
      const paused = this.hovered() || this.focused() || this.prefersReducedMotion();
      const pages = this.totalPages();
      // Read counter so resetAutoplay() restarts the timer
      this.autoplayResetCounter();

      if (
        !isPlatformBrowser(this.platformId) ||
        !enabled ||
        paused ||
        interval <= 0 ||
        pages <= 1
      ) {
        return;
      }

      const id = window.setInterval(() => {
        const current = this.clampedActiveIndex();
        const total = this.totalPages();
        if (total <= 1) {
          return;
        }
        if (current < total - 1) {
          this.selectPageByIndex(current + 1, 'autoplay');
        } else if (this.circular()) {
          this.selectPageByIndex(0, 'autoplay');
        }
      }, interval);

      onCleanup(() => {
        window.clearInterval(id);
      });
    });

    // Polite ARIA live announcement on slide changes (skipping initial render)
    effect(() => {
      const announceFn = this.announcement();
      const pages = this.totalPages();
      const groups = this.groupIndexList();
      const index = this.clampedActiveIndex();

      if (!announceFn || pages <= 0) {
        return;
      }

      const text = announceFn(index, pages, groups);
      if (!this.announcementInitialized) {
        this.announcementInitialized = true;
        this.lastAnnouncedText = text;
        return;
      }

      if (text && text !== this.lastAnnouncedText) {
        this.lastAnnouncedText = text;
        this.announcer.announce(text, 'polite');
      }
    });
  }

  /** @internal */
  selectPageByIndex(index: number, type: FuiCarouselChangeType = 'click', event?: Event): void {
    const pages = this.totalPages();
    if (pages <= 0) {
      return;
    }
    const next = this.circular()
      ? ((index % pages) + pages) % pages
      : Math.min(Math.max(0, index), pages - 1);

    if (next !== this.clampedActiveIndex()) {
      this.activeIndex.set(next);
      this.indexChange.emit({ index: next, type, event });
    }
  }

  /** @internal */
  selectPageByDirection(direction: FuiCarouselButtonNavType, event?: Event): number {
    const current = this.clampedActiveIndex();
    const pages = this.totalPages();
    if (pages <= 0) {
      return current;
    }
    const delta = direction === 'next' ? 1 : -1;
    const rawNext = current + delta;
    const next = this.circular()
      ? ((rawNext % pages) + pages) % pages
      : Math.min(Math.max(0, rawNext), pages - 1);

    if (next !== current) {
      this.activeIndex.set(next);
      this.indexChange.emit({ index: next, type: 'click', event });
    }
    return next;
  }

  /** @internal */
  selectPageByCardId(cardId: string, event?: Event): void {
    const cardIndex = this.cardIds().indexOf(cardId);
    if (cardIndex === -1) {
      return;
    }
    const groups = this.groupIndexList();
    const pageIndex = groups.findIndex((group) => group.includes(cardIndex));
    if (pageIndex !== -1) {
      this.selectPageByIndex(pageIndex, 'focus', event);
    }
  }

  /** @internal */
  setAutoplay(enabled: boolean): void {
    this.autoplayEnabled.set(enabled);
  }

  /** @internal */
  resetAutoplay(): void {
    this.autoplayResetCounter.update((c) => c + 1);
  }

  /** @internal */
  setDragState(offsetPx: number, dragging: boolean): void {
    this.dragOffsetPx.set(offsetPx);
    this.isDragging.set(dragging);
  }

  /** @internal */
  registerCard(id: string): void {
    this.cardIds.update((ids) => (ids.includes(id) ? ids : [...ids, id]));
  }

  /** @internal */
  unregisterCard(id: string): void {
    this.cardIds.update((ids) => ids.filter((item) => item !== id));
  }

  /** @internal */
  isCardVisible(cardId: string): boolean {
    const ids = this.cardIds();
    const cardIndex = ids.indexOf(cardId);
    if (cardIndex === -1) {
      return false;
    }
    const group = this.groupIndexList()[this.clampedActiveIndex()];
    return group ? group.includes(cardIndex) : cardIndex === 0;
  }

  /** @internal */
  getSlideIdsForPage(pageIndex: number): string {
    const ids = this.cardIds();
    const group = this.groupIndexList()[pageIndex] ?? [];
    return group
      .map((slideIndex) => ids[slideIndex])
      .filter(Boolean)
      .join(' ');
  }

  /** @internal */
  focusOppositeNavButton(sourceButton: HTMLElement): void {
    const buttons = Array.from(
      this.hostElement.querySelectorAll<HTMLButtonElement>('button.fui-carousel-button'),
    );
    const opposite = buttons.find((btn) => btn !== sourceButton && !btn.disabled);
    opposite?.focus();
  }

  /** @internal */
  protected onPointerEnter(): void {
    this.hovered.set(true);
  }

  /** @internal */
  protected onPointerLeave(): void {
    this.hovered.set(false);
  }

  /** @internal */
  protected onFocusIn(): void {
    this.focused.set(true);
  }

  /** @internal */
  protected onFocusOut(event: FocusEvent): void {
    const related = event.relatedTarget as Node | null;
    if (!related || !this.hostElement.contains(related)) {
      this.focused.set(false);
    }
  }
}
