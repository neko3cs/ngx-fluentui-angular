import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  contentChildren,
  inject,
} from '@angular/core';
import { FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT } from './teaching-popover-context';
import { FuiTeachingPopoverCarouselNavButton } from './teaching-popover-carousel-nav-button';

/**
 * Fluent 2 TeachingPopoverCarouselNav following `@fluentui/react-teaching-popover` v9.
 *
 * Horizontal `tablist` of step dots with arrow-key navigation. Automatically renders
 * default step buttons when no custom `FuiTeachingPopoverCarouselNavButton` children are projected.
 */
@Component({
  selector: 'fui-teaching-popover-carousel-nav',
  imports: [FuiTeachingPopoverCarouselNavButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './teaching-popover-carousel-nav.html',
  host: {
    class: 'fui-teaching-popover-carousel-nav',
    role: 'tablist',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class FuiTeachingPopoverCarouselNav {
  private readonly carousel = inject(FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly directionality = inject(Directionality, { optional: true });

  private readonly projectedButtons = contentChildren(FuiTeachingPopoverCarouselNavButton);

  /** @internal */
  protected readonly values = this.carousel.values;

  /** @internal */
  protected readonly hasCustomButtons = computed(() => this.projectedButtons().length > 0);

  /** @internal */
  protected onKeyDown(event: KeyboardEvent): void {
    const key = event.key;
    if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'Home' && key !== 'End') {
      return;
    }

    const tabs = Array.from(
      this.hostElement.querySelectorAll<HTMLButtonElement>('button[role="tab"]:not(:disabled)'),
    );
    const currentIndex = tabs.indexOf(event.target as HTMLButtonElement);
    if (currentIndex === -1 || tabs.length === 0) {
      return;
    }

    const isRtl = this.isRtl();
    let nextIndex = currentIndex;
    if (key === 'Home') {
      nextIndex = 0;
    } else if (key === 'End') {
      nextIndex = tabs.length - 1;
    } else if ((key === 'ArrowRight' && !isRtl) || (key === 'ArrowLeft' && isRtl)) {
      nextIndex = Math.min(currentIndex + 1, tabs.length - 1);
    } else {
      nextIndex = Math.max(currentIndex - 1, 0);
    }

    event.preventDefault();
    if (nextIndex !== currentIndex) {
      tabs[nextIndex]?.focus();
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
