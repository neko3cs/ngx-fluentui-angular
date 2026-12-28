import { isElementRtl } from '@neko3cs/ngx-fluentui-angular/core';
import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { FUI_CAROUSEL_CONTEXT } from './carousel-context';

const DEFAULT_DRAG_THRESHOLD_PX = 40;

/**
 * Fluent 2 CarouselViewport following `@fluentui/react-carousel` v9.
 *
 * Clips the horizontal slide track and optionally handles pointer drag gestures
 * when `draggable` is enabled on the parent `FuiCarousel`.
 */
@Component({
  selector: 'fui-carousel-viewport',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './carousel-viewport.html',
  host: {
    class: 'fui-carousel-viewport',
    '[class.fui-carousel-viewport--draggable]': 'carousel.draggable()',
    '[class.fui-carousel-viewport--dragging]': 'carousel.isDragging()',
    '(pointerdown)': 'onPointerDown($event)',
  },
})
export class FuiCarouselViewport {
  /** @internal */
  protected readonly carousel = inject(FUI_CAROUSEL_CONTEXT);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly directionality = inject(Directionality, { optional: true });
  private readonly destroyRef = inject(DestroyRef);

  /** Minimum horizontal drag distance in pixels required to trigger a page change. Defaults to `40`. */
  readonly dragThreshold = input(DEFAULT_DRAG_THRESHOLD_PX, { transform: numberAttribute });

  private activePointerId: number | null = null;
  private startX = 0;
  private removeDragListeners: (() => void) | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.stopDragging());
  }

  /** @internal */
  protected onPointerDown(event: PointerEvent): void {
    if (!this.carousel.draggable() || event.button !== 0) {
      return;
    }
    this.stopDragging();

    this.activePointerId = event.pointerId;
    this.startX = event.clientX;
    try {
      this.hostElement.setPointerCapture?.(event.pointerId);
    } catch {
      // Synthetic events or environments without active pointer state may reject capture.
    }
    this.carousel.setDragState(0, true);

    const onPointerMove = (moveEvent: PointerEvent) => this.handlePointerMove(moveEvent);
    const onPointerEnd = (endEvent: PointerEvent) => this.handlePointerEnd(endEvent);
    this.hostElement.addEventListener('pointermove', onPointerMove);
    this.hostElement.addEventListener('pointerup', onPointerEnd);
    this.hostElement.addEventListener('pointercancel', onPointerEnd);
    this.removeDragListeners = () => {
      this.hostElement.removeEventListener('pointermove', onPointerMove);
      this.hostElement.removeEventListener('pointerup', onPointerEnd);
      this.hostElement.removeEventListener('pointercancel', onPointerEnd);
    };
  }

  private handlePointerMove(event: PointerEvent): void {
    if (this.activePointerId !== event.pointerId) {
      return;
    }
    this.carousel.setDragState(event.clientX - this.startX, true);
  }

  private handlePointerEnd(event: PointerEvent): void {
    if (this.activePointerId !== event.pointerId) {
      return;
    }
    const deltaX = event.clientX - this.startX;
    this.stopDragging();

    const threshold = Math.max(0, this.dragThreshold());
    if (event.type === 'pointerup' && Math.abs(deltaX) >= threshold) {
      const isRtl = this.isRtl();
      const swipedForward = isRtl ? deltaX > 0 : deltaX < 0;
      const current = this.carousel.activeIndex();
      this.carousel.selectPageByIndex(current + (swipedForward ? 1 : -1), 'drag', event);
      this.carousel.resetAutoplay();
    }
  }

  private stopDragging(): void {
    this.removeDragListeners?.();
    this.removeDragListeners = null;
    if (this.activePointerId !== null) {
      const pointerId = this.activePointerId;
      this.activePointerId = null;
      try {
        this.hostElement.releasePointerCapture?.(pointerId);
      } catch {
        // Capture may already have been released by the browser.
      }
      this.carousel.setDragState(0, false);
    }
  }

  private isRtl(): boolean {
    return isElementRtl(this.hostElement, this.directionality);
  }
}
