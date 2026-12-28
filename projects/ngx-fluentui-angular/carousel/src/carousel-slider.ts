import { isElementRtl } from '@neko3cs/ngx-fluentui-angular/core';
import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import {
  FUI_CAROUSEL_CONTEXT,
  FUI_CAROUSEL_SLIDER_CONTEXT,
  type FuiCarouselSliderContext,
} from './carousel-context';

/**
 * Fluent 2 CarouselSlider following `@fluentui/react-carousel` v9.
 *
 * Flex track holding `FuiCarouselCard` slides and translating to the active page.
 */
@Component({
  selector: 'fui-carousel-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './carousel-slider.html',
  providers: [
    {
      provide: FUI_CAROUSEL_SLIDER_CONTEXT,
      useFactory: (): FuiCarouselSliderContext => {
        const slider = inject(FuiCarouselSlider);
        return {
          cardFocus: slider.cardFocus,
        };
      },
    },
  ],
  host: {
    class: 'fui-carousel-slider',
    '[class.fui-carousel-slider--elevated]': "carousel.appearance() === 'elevated'",
    '[class.fui-carousel-slider--fade]': "carousel.motion() === 'fade'",
    '[class.fui-carousel-slider--dragging]': 'carousel.isDragging()',
    '[class.fui-carousel-slider--align-start]': "carousel.align() === 'start'",
    '[class.fui-carousel-slider--align-center]': "carousel.align() === 'center'",
    '[class.fui-carousel-slider--align-end]': "carousel.align() === 'end'",
    '[class.fui-carousel-slider--whitespace]': 'carousel.whitespace()',
    '[style.--fui-carousel-group-size]': 'groupSizeCss()',
    '[style.transform]': 'trackTransform()',
  },
})
export class FuiCarouselSlider {
  /** @internal */
  protected readonly carousel = inject(FUI_CAROUSEL_CONTEXT);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly directionality = inject(Directionality, { optional: true });

  /** Makes individual `FuiCarouselCard` elements focusable (`tabindex="0"`). */
  readonly cardFocus = input(false, { transform: booleanAttribute });

  /** @internal */
  protected readonly groupSizeCss = computed(() => {
    const groups = this.carousel.groupIndexList();
    return groups.length > 0 ? Math.max(1, groups[0].length) : 1;
  });

  /** @internal */
  protected readonly trackTransform = computed(() => {
    const index = this.carousel.activeIndex();
    const dragPx = this.carousel.dragOffsetPx();
    const groups = this.carousel.groupIndexList();
    const groupSize = this.groupSizeCss();
    const totalSlides = this.carousel.totalSlides();
    const cardWidthPct = 100 / groupSize;
    const totalWidthPct = totalSlides * cardWidthPct;

    let offset = 0;
    if (totalWidthPct > 100 && groups.length > 0) {
      const page = groups[Math.min(index, groups.length - 1)] ?? [];
      const pageStartPct = (page[0] ?? index * groupSize) * cardWidthPct;
      const pageWidthPct = page.length * cardWidthPct;
      const align = this.carousel.align();

      let rawOffset = pageStartPct;
      if (align === 'center') {
        rawOffset = pageStartPct - (100 - pageWidthPct) / 2;
      } else if (align === 'end') {
        rawOffset = pageStartPct - (100 - pageWidthPct);
      }

      const maxOffset = Math.max(0, totalWidthPct - 100);
      offset = this.carousel.whitespace()
        ? Math.max(0, rawOffset)
        : Math.min(Math.max(0, rawOffset), maxOffset);
    }

    const sign = this.isRtl() ? 1 : -1;
    const offsetPct = offset === 0 ? 0 : sign * offset;
    if (dragPx !== 0) {
      return `translateX(calc(${offsetPct}% + ${dragPx}px))`;
    }
    return `translateX(${offsetPct}%)`;
  });

  private isRtl(): boolean {
    return isElementRtl(this.hostElement, this.directionality);
  }
}
