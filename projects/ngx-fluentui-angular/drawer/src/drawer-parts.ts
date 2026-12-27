import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injectable,
  InjectionToken,
  ViewEncapsulation,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
export const DRAWER_TITLE_ID = new InjectionToken<() => string | null>('Drawer title ID');

/** Shares the scroll state of the body with the header and footer. @internal */
@Injectable()
export class FuiDrawerScroll {
  /** Whether content is hidden above / below the visible part of the body. */
  readonly hasContentAbove = signal(false);
  readonly hasContentBelow = signal(false);
}

/** Header of a drawer. Separated from the body by a line while the body is scrolled. */
@Component({
  selector: 'fui-drawer-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './drawer-content.html',
  host: {
    class: 'fui-drawer-header',
    '[class.fui-drawer-header--separator]': 'scroll?.hasContentAbove()',
  },
})
export class FuiDrawerHeader {
  protected readonly scroll = inject(FuiDrawerScroll, { optional: true });
}

/** Navigation row (e.g. a back button) above the title in {@link FuiDrawerHeader}. */
@Component({
  selector: 'fui-drawer-header-navigation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './drawer-content.html',
  host: { class: 'fui-drawer-header-navigation' },
})
export class FuiDrawerHeaderNavigation {}

/** Marks the action next to {@link FuiDrawerHeaderTitle}, usually a close button. */
@Directive({ selector: '[fuiDrawerHeaderAction]' })
export class FuiDrawerHeaderAction {}

/** Title in {@link FuiDrawerHeader}. Names an overlay drawer. */
@Component({
  selector: 'fui-drawer-header-title',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './drawer-header-title.html',
  host: { class: 'fui-drawer-header-title' },
})
export class FuiDrawerHeaderTitle {
  protected readonly titleId = inject(DRAWER_TITLE_ID, { optional: true });
}

/** Scrollable content of a drawer. */
@Component({
  selector: 'fui-drawer-body',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './drawer-content.html',
  host: { class: 'fui-drawer-body', '(scroll)': 'updateScroll()' },
})
export class FuiDrawerBody {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly scroll = inject(FuiDrawerScroll, { optional: true });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.updateScroll();
      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(() => this.updateScroll());
        observer.observe(this.hostElement);
        destroyRef.onDestroy(() => observer.disconnect());
      }
    });
    destroyRef.onDestroy(() => {
      this.scroll?.hasContentAbove.set(false);
      this.scroll?.hasContentBelow.set(false);
    });
  }

  protected updateScroll(): void {
    const { scrollTop, scrollHeight, clientHeight } = this.hostElement;
    const scrollable = scrollHeight - clientHeight;
    this.scroll?.hasContentAbove.set(scrollable > 1 && scrollTop > 0);
    // Scroll positions are fractional on scaled displays, so allow for rounding.
    this.scroll?.hasContentBelow.set(scrollable > 1 && scrollable - scrollTop > 2);
  }
}

/** Footer of a drawer, usually containing buttons. */
@Component({
  selector: 'fui-drawer-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './drawer-content.html',
  host: {
    class: 'fui-drawer-footer',
    '[class.fui-drawer-footer--separator]': 'scroll?.hasContentBelow()',
  },
})
export class FuiDrawerFooter {
  protected readonly scroll = inject(FuiDrawerScroll, { optional: true });
}
