import { InteractivityChecker } from '@angular/cdk/a11y';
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
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { FuiIdGenerator, getTabbableElements } from '@neko3cs/ngx-fluentui-angular/core';
import { TabKeyTracker } from './tab-key-tracker';

/** Visual appearance for {@link FuiCard}, matching `@fluentui/react-components` v9. */
export type FuiCardAppearance = 'filled' | 'filled-alternative' | 'outline' | 'subtle';

/** Size variant (padding, gap and corner radius) for {@link FuiCard}. */
export type FuiCardSize = 'small' | 'medium' | 'large';

/** Layout direction for {@link FuiCard}. */
export type FuiCardOrientation = 'vertical' | 'horizontal';

/**
 * How the focus moves between a {@link FuiCard} and the elements inside it:
 * - `'off'`: the card cannot be focused
 * - `'no-tab'`: Tab skips the elements. Enter moves into the card, where Tab stays until Escape
 *   returns to the card
 * - `'tab-exit'`: like `'no-tab'`, but Tab leaves the card after the last element
 * - `'tab-only'`: Tab moves through the card and all elements
 *
 * Shift+Tab from the element after the card always moves to the card itself.
 */
export type FuiCardFocusMode = 'off' | 'no-tab' | 'tab-exit' | 'tab-only';

/** Elements inside a card that handle their own clicks. */
const INTERACTIVE_DESCENDANTS =
  'a, button, input, label, select, textarea, [role="button"], [role="link"], [tabindex], ' +
  '.fui-card__floating-action';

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

/**
 * Marks an action in the top corner of {@link FuiCard}. It replaces the hidden checkbox of a
 * `selectable` card, so it is usually a checkbox bound to the same state:
 * `<fui-checkbox fuiCardFloatingAction [(checked)]="selected" />`.
 */
@Directive({ selector: '[fuiCardFloatingAction]' })
export class FuiCardFloatingAction {}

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

  constructor() {
    const card = inject(
      forwardRef(() => FuiCard),
      { optional: true },
    );
    if (card) {
      card.registerHeader(this.titleId);
      inject(DestroyRef).onDestroy(() => card.unregisterHeader(this.titleId));
    }
  }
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
    '[attr.tabindex]': "isFocusable() ? '0' : null",
    '[attr.aria-disabled]': "disabled() ? 'true' : null",
    '(click)': 'onClick($event)',
    '(keydown)': 'onKeyDown($event)',
    '(focusin)': 'onFocusIn($event)',
  },
})
export class FuiCard {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly interactivity = inject(InteractivityChecker);
  private readonly tabKey = inject(TabKeyTracker);
  private readonly headerTitleIds = signal<readonly string[]>([]);
  protected readonly floatingAction = contentChild(FuiCardFloatingAction, {
    // Not the one of a nested card. Only direct children are projected.
    descendants: false,
  });

  /** Visual appearance. Defaults to `'filled'`. */
  readonly appearance = input<FuiCardAppearance>('filled');

  /** Size. Defaults to `'medium'`. */
  readonly size = input<FuiCardSize>('medium');

  /** Layout direction. Defaults to `'vertical'`. */
  readonly orientation = input<FuiCardOrientation>('vertical');

  /** Makes the whole card clickable and focusable. */
  readonly interactive = input(false, { transform: booleanAttribute });

  /**
   * How the focus moves between the card and the elements inside it. Ignored by `selectable` cards.
   * By default, only `interactive` cards can be focused, and Enter clicks them. With a mode other
   * than `'off'`, Enter only does so if there is no element to move to.
   */
  readonly focusMode = input<FuiCardFocusMode | undefined>(undefined);

  /** Makes the card selectable. */
  readonly selectable = input(false, { transform: booleanAttribute });

  /** Whether a selectable card is selected (two-way bindable). */
  readonly selected = model<boolean>(false);

  /** Accessible name of the selection checkbox. Defaults to the title in the card header. */
  readonly selectLabel = input<string>('');

  /** Disables the card and suppresses clicks on it. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Focus mode in effect, or `null` for the default behavior. */
  private readonly activeFocusMode = computed(() =>
    this.disabled() || this.selectable() ? null : (this.focusMode() ?? null),
  );
  protected readonly isFocusable = computed(() => {
    const mode = this.activeFocusMode();
    return mode ? mode !== 'off' : this.interactive() && !this.selectable() && !this.disabled();
  });

  protected readonly labelledBy = computed(() =>
    this.selectLabel() ? null : (this.headerTitleIds()[0] ?? null),
  );

  /** @internal */
  registerHeader(titleId: string): void {
    this.headerTitleIds.update((ids) => (ids.includes(titleId) ? ids : [...ids, titleId]));
  }

  /** @internal */
  unregisterHeader(titleId: string): void {
    this.headerTitleIds.update((ids) => ids.filter((id) => id !== titleId));
  }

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
      const unregisterTab = this.tabKey.register(
        this.hostElement,
        (event, active) => {
          const mode = this.activeFocusMode();
          if (mode && mode !== 'off') {
            this.onTab(event, active === this.hostElement, mode, active);
          }
        },
        () => {
          const mode = this.activeFocusMode();
          return mode !== null && mode !== 'off';
        },
      );
      inject(DestroyRef).onDestroy(() => {
        this.hostElement.removeEventListener('click', blockWhenDisabled, true);
        unregisterTab();
      });
    }
  }

  protected onClick(event: MouseEvent): void {
    if (this.selectable() && !this.isFromInteractiveDescendant(event)) {
      this.selected.update((selected) => !selected);
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    // Some keys can also belong to an IME composition.
    if (event.defaultPrevented || event.isComposing) {
      return;
    }
    const isOnCard = event.target === this.hostElement;
    const hasModifier = event.ctrlKey || event.altKey || event.shiftKey || event.metaKey;
    const mode = this.activeFocusMode();
    if (event.key === 'Enter' && isOnCard && !hasModifier) {
      const first = mode && mode !== 'off' ? this.tabbableElements()[0] : undefined;
      if (first) {
        event.preventDefault();
        first.focus();
      } else if (this.interactive()) {
        this.hostElement.click();
      }
    } else if (!mode || mode === 'off') {
      return;
    } else if (event.key === 'Escape' && !isOnCard && !hasModifier) {
      // Keep Escape from also closing an enclosing dialog, popover, etc.
      event.preventDefault();
      event.stopPropagation();
      this.hostElement.focus();
    } else if (event.key === 'Tab') {
      this.onTab(event, isOnCard, mode);
    }
  }

  private onTab(
    event: KeyboardEvent,
    isOnCard: boolean,
    mode: FuiCardFocusMode,
    target: EventTarget | null = event.target,
  ): void {
    if (isOnCard) {
      if (!event.shiftKey && mode !== 'tab-only') {
        // Tab moves on to the element after the card.
        this.setDuringTab(Array.from(this.hostElement.children), 'inert', '');
      }
      return;
    }
    const elements = this.tabbableElements();
    const [edge, next] = event.shiftKey
      ? [elements[0], elements.at(-1)]
      : [elements.at(-1), elements[0]];
    if (target !== edge) {
      return;
    }
    if (mode === 'no-tab') {
      event.preventDefault();
      next?.focus();
    } else if (event.shiftKey) {
      // Like React v9, Shift+Tab moves on to the element before the card.
      this.setDuringTab([this.hostElement], 'tabindex', '-1');
    }
  }

  /** Sets an attribute while the browser moves the focus, which it does right after the event. */
  private setDuringTab(elements: Element[], name: string, value: string): void {
    const previous = elements.map((element) => element.getAttribute(name));
    elements.forEach((element) => element.setAttribute(name, value));
    setTimeout(() =>
      elements.forEach((element, index) => {
        const attribute = previous[index];
        if (attribute === null) {
          element.removeAttribute(name);
        } else {
          element.setAttribute(name, attribute);
        }
      }),
    );
  }

  protected onFocusIn(event: FocusEvent): void {
    const mode = this.activeFocusMode();
    if (
      mode &&
      mode !== 'off' &&
      event.target !== this.hostElement &&
      this.tabKey.isMovingFocus &&
      !this.hostElement.contains(event.relatedTarget as Node | null)
    ) {
      // Shift+Tab from the element after the card.
      this.hostElement.focus();
    }
  }

  private tabbableElements(): HTMLElement[] {
    return getTabbableElements(this.hostElement, this.interactivity).filter(
      (element) => !this.isInsideNestedFocusCard(element),
    );
  }

  private isInsideNestedFocusCard(element: HTMLElement): boolean {
    for (
      let parent = element.parentElement;
      parent && parent !== this.hostElement;
      parent = parent.parentElement
    ) {
      if (this.tabKey.isFocusModeCard(parent)) {
        return true;
      }
    }
    return false;
  }

  protected onCheckboxChange(event: Event): void {
    this.selected.set((event.target as HTMLInputElement).checked);
  }

  private isFromInteractiveDescendant(event: MouseEvent): boolean {
    const closest = (event.target as Element).closest(INTERACTIVE_DESCENDANTS);
    return closest !== null && closest !== this.hostElement && this.hostElement.contains(closest);
  }
}
