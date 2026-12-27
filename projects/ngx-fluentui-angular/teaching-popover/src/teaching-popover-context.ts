import { InjectionToken, type Signal } from '@angular/core';

export type FuiTeachingPopoverAppearance = 'normal' | 'brand';
export type FuiTeachingPopoverMediaLength = 'short' | 'medium' | 'tall';
export type FuiTeachingPopoverFooterLayout = 'horizontal' | 'vertical';
export type FuiTeachingPopoverCarouselFooterLayout = 'centered' | 'right-aligned';
export type FuiTeachingPopoverNavType = 'prev' | 'next';

export type FuiTeachingPopoverCarouselAnnouncement = (
  activeIndex: number,
  totalPages: number,
) => string;

export interface FuiTeachingPopoverContext {
  readonly open: Signal<boolean>;
  readonly appearance: Signal<FuiTeachingPopoverAppearance>;
  close(): void;
  toggle(): void;
  registerTrigger(element: HTMLElement): void;
  unregisterTrigger(element: HTMLElement): void;
}

export interface FuiTeachingPopoverCarouselContext {
  readonly values: Signal<readonly string[]>;
  readonly activeValue: Signal<string | undefined>;
  readonly activeIndex: Signal<number>;
  readonly totalPages: Signal<number>;
  registerCard(value: string): void;
  unregisterCard(value: string): void;
  selectPageByValue(value: string, event?: Event): void;
  selectPageByDirection(direction: FuiTeachingPopoverNavType, event?: Event): void;
}

/** @internal */
export const FUI_TEACHING_POPOVER_CONTEXT = new InjectionToken<FuiTeachingPopoverContext>(
  'FUI_TEACHING_POPOVER_CONTEXT',
);

/** @internal */
export const FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT =
  new InjectionToken<FuiTeachingPopoverCarouselContext>('FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT');
