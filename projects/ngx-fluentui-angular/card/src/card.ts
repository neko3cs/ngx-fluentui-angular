import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';

/** Visual appearance for {@link FuiCard}, matching `@fluentui/react-components` v9. */
export type FuiCardAppearance = 'filled' | 'filled-alternative' | 'outline' | 'subtle';

/** Size variant (padding, gap and corner radius) for {@link FuiCard}. */
export type FuiCardSize = 'small' | 'medium' | 'large';

/** Layout direction for {@link FuiCard}. */
export type FuiCardOrientation = 'vertical' | 'horizontal';

/** Elements inside a card that handle their own clicks. */
const INTERACTIVE_DESCENDANTS =
  'a, button, input, label, select, textarea, [role="button"], [role="link"], [tabindex]';

/** Marks the image of {@link FuiCardHeader}. */
@Directive({ selector: '[fuiCardHeaderImage]' })
export class FuiCardHeaderImage {}

/** Marks the description of {@link FuiCardHeader}. */
@Directive({ selector: '[fuiCardHeaderDescription]' })
export class FuiCardHeaderDescription {}

/** Marks the action (e.g. a menu button) of {@link FuiCardHeader}. */
@Directive({ selector: '[fuiCardHeaderAction]' })
export class FuiCardHeaderAction {}

/** Marks the logo shown on top of {@link FuiCardPreview}. */
@Directive({ selector: '[fuiCardPreviewLogo]' })
export class FuiCardPreviewLogo {}

/** Marks the action aligned to the end of {@link FuiCardFooter}. */
@Directive({ selector: '[fuiCardFooterAction]' })
export class FuiCardFooterAction {}

/** Header of {@link FuiCard}: an optional image, the title, a description and an action. */
@Component({
  selector: 'fui-card-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './card-header.html',
  host: { class: 'fui-card-header' },
})
export class FuiCardHeader {
  /** @internal */
  readonly titleId = inject(FuiIdGenerator).next('card-header');
}

/** Full-bleed preview (image, video, etc.) of {@link FuiCard}. */
@Component({
  selector: 'fui-card-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './card-preview.html',
  host: { class: 'fui-card-preview' },
})
export class FuiCardPreview {}

/** Footer of {@link FuiCard}, usually containing buttons. */
@Component({
  selector: 'fui-card-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './card-footer.html',
  host: { class: 'fui-card-footer' },
})
export class FuiCardFooter {}

/**
 * Fluent 2 Card following `@fluentui/react-components` v9.
 *
 * - `interactive` makes the whole card clickable and focusable; handle `(click)` on it. Enter also
 *   clicks it. Unlike React v9, it is not inferred from the presence of event handlers.
 * - `selectable` toggles `selected` when the card is clicked. A visually hidden checkbox, named by
 *   the card header or `selectLabel`, provides keyboard and assistive technology support.
 */
@Component({
  selector: 'fui-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './card.css',
  templateUrl: './card.html',
  host: {
    role: 'group',
    '[class]':
      "'fui-card fui-card--' + appearance() + ' fui-card--' + size() + ' fui-card--' + orientation()",
    '[class.fui-card--interactive]': '(interactive() || selectable()) && !disabled()',
    '[class.fui-card--selected]': 'selectable() && selected()',
    '[class.fui-card--disabled]': 'disabled()',
    '[attr.tabindex]': "interactive() && !selectable() && !disabled() ? '0' : null",
    '[attr.aria-disabled]': "disabled() ? 'true' : null",
    '(click)': 'onClick($event)',
    '(keydown.enter)': 'onEnter($event)',
  },
})
export class FuiCard {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly header = contentChild(FuiCardHeader);

  /** Visual appearance. Defaults to `'filled'`. */
  readonly appearance = input<FuiCardAppearance>('filled');

  /** Size. Defaults to `'medium'`. */
  readonly size = input<FuiCardSize>('medium');

  /** Layout direction. Defaults to `'vertical'`. */
  readonly orientation = input<FuiCardOrientation>('vertical');

  /** Makes the whole card clickable and focusable. */
  readonly interactive = input(false, { transform: booleanAttribute });

  /** Makes the card selectable. */
  readonly selectable = input(false, { transform: booleanAttribute });

  /** Whether a selectable card is selected (two-way bindable). */
  readonly selected = model<boolean>(false);

  /** Accessible name of the selection checkbox. Defaults to the title in the card header. */
  readonly selectLabel = input<string>('');

  /** Disables the card and suppresses clicks on it. */
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly labelledBy = computed(() =>
    this.selectLabel() ? null : (this.header()?.titleId ?? null),
  );

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      // Registered in the capture phase so that template `(click)` listeners are suppressed too.
      const blockWhenDisabled = (event: Event): void => {
        if (this.disabled()) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      };
      this.hostElement.addEventListener('click', blockWhenDisabled, true);
      inject(DestroyRef).onDestroy(() =>
        this.hostElement.removeEventListener('click', blockWhenDisabled, true),
      );
    }
  }

  protected onClick(event: MouseEvent): void {
    if (this.selectable() && !this.isFromInteractiveDescendant(event)) {
      this.selected.update((selected) => !selected);
    }
  }

  protected onEnter(event: Event): void {
    if (this.interactive() && event.target === this.hostElement) {
      this.hostElement.click();
    }
  }

  protected onCheckboxChange(event: Event): void {
    this.selected.set((event.target as HTMLInputElement).checked);
  }

  private isFromInteractiveDescendant(event: MouseEvent): boolean {
    const closest = (event.target as Element).closest(INTERACTIVE_DESCENDANTS);
    return closest !== null && closest !== this.hostElement && this.hostElement.contains(closest);
  }
}
