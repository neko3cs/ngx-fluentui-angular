import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  model,
} from '@angular/core';
import { FUI_CAROUSEL_CONTEXT } from './carousel-context';

/**
 * Fluent 2 CarouselAutoplayButton following `@fluentui/react-carousel` v9.
 *
 * Toggle button controlling autoplay on its parent `FuiCarousel`.
 */
@Component({
  selector: 'button[fuiCarouselAutoplayButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './carousel-autoplay-button.html',
  host: {
    class: 'fui-carousel-autoplay-button',
    type: 'button',
    '[attr.aria-pressed]': "checked() ? 'true' : 'false'",
    '[attr.aria-label]': 'resolvedAriaLabel()',
    '(click)': 'onClick($event)',
  },
})
export class FuiCarouselAutoplayButton {
  private readonly carousel = inject(FUI_CAROUSEL_CONTEXT);
  private readonly destroyRef = inject(DestroyRef);

  /** Whether autoplay is active. Supports two-way binding via `[(checked)]`. */
  readonly checked = model(false);

  /** Accessible label. Defaults to `'Pause autoplay'` / `'Enable autoplay'`. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  /** @internal */
  protected readonly resolvedAriaLabel = computed(
    () => this.ariaLabel() ?? (this.checked() ? 'Pause autoplay' : 'Enable autoplay'),
  );

  constructor() {
    effect(() => {
      this.carousel.setAutoplay(this.checked());
    });

    this.destroyRef.onDestroy(() => {
      this.carousel.setAutoplay(false);
    });
  }

  /** @internal */
  protected onClick(event: MouseEvent): void {
    if (event.defaultPrevented) {
      return;
    }
    this.checked.update((v) => !v);
  }
}
