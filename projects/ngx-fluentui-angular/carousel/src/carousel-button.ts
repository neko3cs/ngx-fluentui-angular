import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { FUI_CAROUSEL_CONTEXT, type FuiCarouselButtonNavType } from './carousel-context';

/**
 * Fluent 2 CarouselButton following `@fluentui/react-carousel` v9.
 *
 * Previous/next navigation button that disables at boundary slides when non-circular
 * and transfers focus to the opposite navigation button when reaching a boundary.
 */
@Component({
  selector: 'button[fuiCarouselButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './carousel-button.html',
  host: {
    class: 'fui-carousel-button',
    type: 'button',
    '[class.fui-carousel-button--prev]': "navType() === 'prev'",
    '[class.fui-carousel-button--next]': "navType() === 'next'",
    '[disabled]': 'isTrailing()',
    '[attr.aria-disabled]': "isTrailing() ? 'true' : null",
    '[attr.tabindex]': 'isTrailing() ? -1 : 0',
    '[attr.aria-label]': 'resolvedAriaLabel()',
    '(click)': 'onClick($event)',
  },
})
export class FuiCarouselButton {
  private readonly carousel = inject(FUI_CAROUSEL_CONTEXT);
  private readonly hostElement = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;
  private readonly directionality = inject(Directionality, { optional: true });

  /** Direction of slide navigation (`'prev' | 'next'`). Defaults to `'next'`. */
  readonly navType = input<FuiCarouselButtonNavType>('next');

  /** Accessible label. Defaults to `'Previous slide'` or `'Next slide'`. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  /** @internal */
  protected readonly resolvedAriaLabel = computed(
    () => this.ariaLabel() ?? (this.navType() === 'prev' ? 'Previous slide' : 'Next slide'),
  );

  /** @internal */
  protected readonly isTrailing = computed(() => {
    const pages = this.carousel.totalPages();
    if (pages <= 1) {
      return true;
    }
    if (this.carousel.circular()) {
      return false;
    }
    const index = this.carousel.activeIndex();
    return this.navType() === 'prev' ? index <= 0 : index >= pages - 1;
  });

  /** @internal */
  protected readonly showRightChevron = computed(() => {
    const isRtl = this.isRtl();
    return this.navType() === 'next' ? !isRtl : isRtl;
  });

  /** @internal */
  protected onClick(event: MouseEvent): void {
    if (event.defaultPrevented || this.isTrailing()) {
      return;
    }
    const nextIndex = this.carousel.selectPageByDirection(this.navType(), event);
    const total = this.carousel.totalPages();
    const becameTrailing =
      !this.carousel.circular() &&
      (this.navType() === 'prev' ? nextIndex <= 0 : nextIndex >= total - 1);

    if (becameTrailing) {
      this.carousel.focusOppositeNavButton(this.hostElement);
    }
    this.carousel.resetAutoplay();
  }

  private isRtl(): boolean {
    const dirAttr = this.hostElement.closest?.('[dir]')?.getAttribute('dir');
    if (dirAttr === 'rtl' || dirAttr === 'ltr') {
      return dirAttr === 'rtl';
    }
    return this.directionality?.value === 'rtl';
  }
}
