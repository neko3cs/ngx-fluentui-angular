import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import { FUI_CAROUSEL_CONTEXT } from './carousel-context';

const DRAG_THRESHOLD_PX = 40;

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
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'onPointerEnd($event)',
    '(pointercancel)': 'onPointerEnd($event)',
  },
})
export class FuiCarouselViewport {
  /** @internal */
  protected readonly carousel = inject(FUI_CAROUSEL_CONTEXT);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly directionality = inject(Directionality, { optional: true });

  private activePointerId: number | null = null;
  private startX = 0;

  /** @internal */
  protected onPointerDown(event: PointerEvent): void {
    if (!this.carousel.draggable() || event.button !== 0) {
      return;
    }
    this.activePointerId = event.pointerId;
    this.startX = event.clientX;
    this.hostElement.setPointerCapture?.(event.pointerId);
    this.carousel.setDragState(0, true);
  }

  /** @internal */
  protected onPointerMove(event: PointerEvent): void {
    if (this.activePointerId !== event.pointerId) {
      return;
    }
    this.carousel.setDragState(event.clientX - this.startX, true);
  }

  /** @internal */
  protected onPointerEnd(event: PointerEvent): void {
    if (this.activePointerId !== event.pointerId) {
      return;
    }
    const deltaX = event.clientX - this.startX;
    this.activePointerId = null;
    this.hostElement.releasePointerCapture?.(event.pointerId);
    this.carousel.setDragState(0, false);

    if (Math.abs(deltaX) >= DRAG_THRESHOLD_PX) {
      const isRtl = this.isRtl();
      const swipedForward = isRtl ? deltaX > 0 : deltaX < 0;
      const current = this.carousel.activeIndex();
      this.carousel.selectPageByIndex(current + (swipedForward ? 1 : -1), 'drag', event);
      this.carousel.resetAutoplay();
    }
  }

  private isRtl(): boolean {
    const dirAttr = this.hostElement.closest?.('[dir]')?.getAttribute('dir');
    if (dirAttr === 'rtl' || dirAttr === 'ltr') {
      return dirAttr === 'rtl';
    }
    return this.directionality?.value === 'rtl';
  }
}
