import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { FuiAnnouncer } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT,
  FUI_TEACHING_POPOVER_CONTEXT,
  type FuiTeachingPopoverCarouselAnnouncement,
  type FuiTeachingPopoverCarouselContext,
  type FuiTeachingPopoverNavType,
} from './teaching-popover-context';

/**
 * Fluent 2 TeachingPopoverCarousel following `@fluentui/react-teaching-popover` v9.
 *
 * Manages multi-step walkthrough state (`value`), page count, polite live announcements,
 * and closing the enclosing `FuiTeachingPopover` upon finishing the initial/final step.
 */
@Component({
  selector: 'fui-teaching-popover-carousel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './teaching-popover-carousel.html',
  providers: [
    {
      provide: FUI_TEACHING_POPOVER_CAROUSEL_CONTEXT,
      useFactory: (): FuiTeachingPopoverCarouselContext => {
        const carousel = inject(FuiTeachingPopoverCarousel);
        return {
          values: carousel.registeredValues,
          activeValue: carousel.resolvedValue,
          activeIndex: carousel.activeIndex,
          totalPages: carousel.totalPages,
          registerCard: (v) => carousel.registerCard(v),
          unregisterCard: (v) => carousel.unregisterCard(v),
          selectPageByValue: (v, event) => carousel.selectPageByValue(v, event),
          selectPageByDirection: (dir, event) => carousel.selectPageByDirection(dir, event),
        };
      },
    },
  ],
  host: {
    class: 'fui-teaching-popover-carousel',
    role: 'region',
    'aria-roledescription': 'carousel',
  },
})
export class FuiTeachingPopoverCarousel {
  private readonly popover = inject(FUI_TEACHING_POPOVER_CONTEXT, { optional: true });
  private readonly announcer = inject(FuiAnnouncer);

  /** Currently active step value. Defaults to the first registered card's value. */
  readonly value = model<string | undefined>(undefined);

  /** Optional polite ARIA announcement formatter on step transitions. */
  readonly announcement = input<FuiTeachingPopoverCarouselAnnouncement | undefined>(undefined);

  /** Emits when the user finishes the tour (clicking initial-step prev or final-step next). */
  readonly finish = output<Event | undefined>();

  /** @internal */
  readonly registeredValues = signal<readonly string[]>([]);

  /** @internal */
  readonly resolvedValue = computed<string | undefined>(() => {
    const current = this.value();
    const list = this.registeredValues();
    if (current !== undefined && list.includes(current)) {
      return current;
    }
    return list[0];
  });

  /** @internal */
  readonly activeIndex = computed(() => {
    const val = this.resolvedValue();
    if (val === undefined) {
      return 0;
    }
    const idx = this.registeredValues().indexOf(val);
    return idx === -1 ? 0 : idx;
  });

  /** @internal */
  readonly totalPages = computed(() => this.registeredValues().length);

  private announcementInitialized = false;
  private lastAnnouncedText = '';

  constructor() {
    effect(() => {
      const announceFn = this.announcement();
      const total = this.totalPages();
      const index = this.activeIndex();
      if (!announceFn || total <= 0) {
        return;
      }
      const text = announceFn(index, total);
      if (!this.announcementInitialized) {
        this.announcementInitialized = true;
        this.lastAnnouncedText = text;
        return;
      }
      if (text && text !== this.lastAnnouncedText) {
        this.lastAnnouncedText = text;
        this.announcer.announce(text, 'polite');
      }
    });
  }

  /** @internal */
  registerCard(value: string): void {
    this.registeredValues.update((list) => (list.includes(value) ? list : [...list, value]));
  }

  /** @internal */
  unregisterCard(value: string): void {
    this.registeredValues.update((list) => list.filter((item) => item !== value));
  }

  /** @internal */
  selectPageByValue(value: string, _event?: Event): void {
    if (this.registeredValues().includes(value)) {
      this.value.set(value);
    }
  }

  /** @internal */
  selectPageByDirection(direction: FuiTeachingPopoverNavType, event?: Event): void {
    const list = this.registeredValues();
    if (list.length === 0) {
      return;
    }
    const currentIndex = this.activeIndex();
    if (direction === 'prev') {
      if (currentIndex <= 0) {
        this.finish.emit(event);
        this.popover?.close();
        return;
      }
      this.value.set(list[currentIndex - 1]);
    } else {
      if (currentIndex >= list.length - 1) {
        this.finish.emit(event);
        this.popover?.close();
        return;
      }
      this.value.set(list[currentIndex + 1]);
    }
  }
}
