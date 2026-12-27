import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  contentChildren,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import {
  FUI_CAROUSEL_CONTEXT,
  FUI_CAROUSEL_NAV_CONTEXT,
  type FuiCarouselNavAppearance,
  type FuiCarouselNavContext,
} from './carousel-context';
import { FuiCarouselNavButton } from './carousel-nav-button';
import { FuiCarouselNavImageButton } from './carousel-nav-image-button';

/**
 * Fluent 2 CarouselNav following `@fluentui/react-carousel` v9.
 *
 * Pagination `tablist` supporting horizontal arrow-key navigation. Renders default
 * dot indicators automatically when no custom `FuiCarouselNavButton` or
 * `FuiCarouselNavImageButton` children are projected.
 */
@Component({
  selector: 'fui-carousel-nav',
  imports: [FuiCarouselNavButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './carousel-nav.html',
  providers: [
    {
      provide: FUI_CAROUSEL_NAV_CONTEXT,
      useFactory: (): FuiCarouselNavContext => {
        const nav = inject(FuiCarouselNav);
        return {
          appearance: nav.appearance,
        };
      },
    },
  ],
  host: {
    class: 'fui-carousel-nav',
    role: 'tablist',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class FuiCarouselNav {
  private readonly carousel = inject(FUI_CAROUSEL_CONTEXT);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly directionality = inject(Directionality, { optional: true });

  private readonly projectedButtons = contentChildren(FuiCarouselNavButton);
  private readonly projectedImageButtons = contentChildren(FuiCarouselNavImageButton);

  /** Visual appearance for pagination indicators (`'default' | 'brand'`). Defaults to `'default'`. */
  readonly appearance = input<FuiCarouselNavAppearance>('default');

  /** Optional explicit total page count overriding the automatic slide count. */
  readonly totalSlides = input<number | undefined, number | string | undefined>(undefined, {
    transform: (v) => (v === undefined || v === '' ? undefined : numberAttribute(v)),
  });

  /** @internal */
  protected readonly hasCustomButtons = computed(
    () => this.projectedButtons().length > 0 || this.projectedImageButtons().length > 0,
  );

  /** @internal */
  protected readonly pageIndices = computed(() => {
    const count = this.totalSlides() ?? this.carousel.totalPages();
    return Array.from({ length: Math.max(0, count) }, (_, i) => i);
  });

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
