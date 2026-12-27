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
} from './teaching-popover-context';

/**
 * Fluent 2 TeachingPopoverCarouselNavButton following `@fluentui/react-teaching-popover` v9.
 *
 * Step indicator dot (`role="tab"`) selecting a specific step `value`.
 */
@Component({
  selector: 'button[fuiTeachingPopoverCarouselNavButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './teaching-popover-carousel-nav-button.html',
  host: {
    class: 'fui-teaching-popover-carousel-nav-button',
    type: 'button',
    role: 'tab',
    '[class.fui-teaching-popover-carousel-nav-button--selected]': 'selected()',
    '[class.fui-teaching-popover-carousel-nav-button--brand]': 'isBrand()',
    '[attr.aria-selected]': "selected() ? 'true' : 'false'",
    '[attr.tabindex]': 'selected() ? 0 : -1',
    '(click)': 'onClick($event)',
  },
})
export class FuiTeachingPopoverCarouselNavButton {
  private readonly carousel = inject(FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT);
  private readonly popover = inject(FUI_TEACHING_POPOVER_CONTEXT, { optional: true });

  /** Step value targeted by this indicator button. */
  readonly value = input.required<string>();

  /** @internal */
  protected readonly selected = computed(() => this.carousel.activeValue() === this.value());

  /** @internal */
  protected readonly isBrand = computed(() => this.popover?.appearance() === 'brand');

  /** @internal */
  protected onClick(event: MouseEvent): void {
    if (event.defaultPrevented) {
      return;
    }
    this.carousel.selectPageByValue(this.value(), event);
  }
}
