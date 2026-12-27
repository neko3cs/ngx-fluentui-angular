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
    const sign = this.isRtl() ? 1 : -1;
    const offsetPct = sign * index * 100;
    if (dragPx !== 0) {
      return `translateX(calc(${offsetPct}% + ${dragPx}px))`;
    }
    return `translateX(${offsetPct}%)`;
  });

  private isRtl(): boolean {
    const dirAttr = this.hostElement.closest?.('[dir]')?.getAttribute('dir');
    if (dirAttr === 'rtl' || dirAttr === 'ltr') {
      return dirAttr === 'rtl';
    }
    return this.directionality?.value === 'rtl';
  }
}
