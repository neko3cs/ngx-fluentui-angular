import { InjectionToken, type Signal } from '@angular/core';

export type FuiCarouselAlign = 'start' | 'center' | 'end';
export type FuiCarouselAppearance = 'flat' | 'elevated';
export type FuiCarouselMotion = 'slide' | 'fade';
export type FuiCarouselGroupSize = number | 'auto';
export type FuiCarouselNavContainerLayout =
  | 'inline'
  | 'inline-wide'
  | 'overlay'
  | 'overlay-wide'
  | 'overlay-expanded';
export type FuiCarouselNavAppearance = 'default' | 'brand';
export type FuiCarouselButtonNavType = 'prev' | 'next';
export type FuiCarouselChangeType = 'click' | 'drag' | 'focus' | 'autoplay';

export interface FuiCarouselIndexChangeEvent {
  readonly index: number;
  readonly type: FuiCarouselChangeType;
  readonly event?: Event;
}

export type FuiCarouselAnnouncement = (
  activeIndex: number,
  totalSlides: number,
  groupIndexList: readonly (readonly number[])[],
) => string;

export interface FuiCarouselContext {
  readonly activeIndex: Signal<number>;
  readonly totalPages: Signal<number>;
  readonly totalSlides: Signal<number>;
  readonly groupIndexList: Signal<readonly (readonly number[])[]>;
  readonly appearance: Signal<FuiCarouselAppearance>;
  readonly align: Signal<FuiCarouselAlign>;
  readonly circular: Signal<boolean>;
  readonly draggable: Signal<boolean>;
  readonly whitespace: Signal<boolean>;
  readonly motion: Signal<FuiCarouselMotion>;
  readonly autoplay: Signal<boolean>;
  readonly prefersReducedMotion: Signal<boolean>;
  readonly dragOffsetPx: Signal<number>;
  readonly isDragging: Signal<boolean>;
  selectPageByIndex(index: number, type?: FuiCarouselChangeType, event?: Event): void;
  selectPageByDirection(direction: FuiCarouselButtonNavType, event?: Event): number;
  selectPageByCardId(cardId: string, event?: Event): void;
  setAutoplay(enabled: boolean): void;
  resetAutoplay(): void;
  setDragState(offsetPx: number, dragging: boolean): void;
  registerCard(id: string): void;
  unregisterCard(id: string): void;
  isCardVisible(cardId: string): boolean;
  getSlideIdsForPage(pageIndex: number): string;
  focusOppositeNavButton(sourceButton: HTMLElement): void;
}

export interface FuiCarouselSliderContext {
  readonly cardFocus: Signal<boolean>;
}

export interface FuiCarouselNavContext {
  readonly appearance: Signal<FuiCarouselNavAppearance>;
}

/** @internal */
export const FUI_CAROUSEL_CONTEXT = new InjectionToken<FuiCarouselContext>('FUI_CAROUSEL_CONTEXT');

/** @internal */
export const FUI_CAROUSEL_SLIDER_CONTEXT = new InjectionToken<FuiCarouselSliderContext>(
  'FUI_CAROUSEL_SLIDER_CONTEXT',
);

/** @internal */
export const FUI_CAROUSEL_NAV_CONTEXT = new InjectionToken<FuiCarouselNavContext>(
  'FUI_CAROUSEL_NAV_CONTEXT',
);
