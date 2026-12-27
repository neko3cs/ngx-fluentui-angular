import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import {
  FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT,
  FUI_TEACHING_POPOVER_CONTEXT,
  type FuiTeachingPopoverNavType,
} from './teaching-popover-context';

/**
 * Fluent 2 TeachingPopoverCarouselFooterButton following `@fluentui/react-teaching-popover` v9.
 *
 * Advances or rewinds the carousel step; when on the initial step (`navType="prev"`) or
 * final step (`navType="next"`), displays `altText` and closes the popover on click.
 */
@Component({
  selector: 'button[fuiTeachingPopoverCarouselFooterButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './teaching-popover-carousel-footer-button.html',
  host: {
    class: 'fui-teaching-popover-carousel-footer-button',
    type: 'button',
    '[class.fui-teaching-popover-carousel-footer-button--primary]':
      "navType() === 'next' && !isBrand()",
    '[class.fui-teaching-popover-carousel-footer-button--brand-primary]':
      "navType() === 'next' && isBrand()",
    '[class.fui-teaching-popover-carousel-footer-button--brand-secondary]':
      "navType() === 'prev' && isBrand()",
    '(click)': 'onClick($event)',
  },
})
export class FuiTeachingPopoverCarouselFooterButton {
  private readonly carousel = inject(FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT);
  private readonly popover = inject(FUI_TEACHING_POPOVER_CONTEXT, { optional: true });

  /** Navigation direction (`'prev' | 'next'`). */
  readonly navType = input.required<FuiTeachingPopoverNavType>();

  /** Alternate label shown at the initial step (`'prev'`) or final step (`'next'`). */
  readonly altText = input<string | undefined>(undefined);

  /** @internal */
  protected readonly isBrand = computed(() => this.popover?.appearance() === 'brand');

  /** @internal */
  protected readonly isTrailing = computed(() => {
    const total = this.carousel.totalPages();
    if (total === 0) {
      return false;
    }
    const index = this.carousel.activeIndex();
    return this.navType() === 'prev' ? index === 0 : index === total - 1;
  });

  /** @internal */
  protected onClick(event: MouseEvent): void {
    if (event.defaultPrevented) {
      return;
    }
    this.carousel.selectPageByDirection(this.navType(), event);
  }
}
