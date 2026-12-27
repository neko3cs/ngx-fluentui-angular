import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import {
  FUI_ACCORDION_CONTEXT,
  type FuiAccordionContext,
  type FuiAccordionNavigation,
  type FuiAccordionToggleEvent,
} from './accordion-context';

const HEADER_BUTTON_SELECTOR = 'button.fui-accordion-header__button:not(:disabled)';

/**
 * Fluent 2 Accordion following `@fluentui/react-accordion` v9.
 *
 * Coordinates open state (`openItems`), single/multi expansion (`multiple`),
 * full collapse behavior (`collapsible`), and optional arrow-key navigation (`navigation`).
 */
@Component({
  selector: 'fui-accordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './accordion.css',
  templateUrl: './accordion.html',
  providers: [
    {
      provide: FUI_ACCORDION_CONTEXT,
      useFactory: (): FuiAccordionContext => {
        const accordion = inject(FuiAccordion);
        return {
          openItems: accordion.openItems,
          multiple: accordion.multiple,
          collapsible: accordion.collapsible,
          navigation: accordion.navigation,
          requestToggle: (value, event) => accordion.requestToggle(value, event),
          handleHeaderKeyDown: (event, headerButton) =>
            accordion.handleHeaderKeyDown(event, headerButton),
        };
      },
    },
  ],
  host: {
    class: 'fui-accordion',
  },
})
export class FuiAccordion {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Currently open item values. Supports two-way binding via `[(openItems)]`. */
  readonly openItems = model<readonly unknown[]>([]);

  /** Allows multiple accordion items to be open at the same time. */
  readonly multiple = input(false, { transform: booleanAttribute });

  /** Allows all accordion items to be collapsed at the same time. */
  readonly collapsible = input(false, { transform: booleanAttribute });

  /** Enables arrow-key navigation (`'linear'` or `'circular'`) across accordion headers. */
  readonly navigation = input<FuiAccordionNavigation | undefined>(undefined);

  /** Emits whenever an accordion header requests toggling an item. */
  readonly toggle = output<FuiAccordionToggleEvent<unknown>>();

  /** @internal */
  requestToggle(value: unknown, event: Event): void {
    const current = this.openItems();
    const next = updateOpenItems(value, current, this.multiple(), this.collapsible());
    this.openItems.set(next);
    this.toggle.emit({ value, openItems: next, event });
  }

  /** @internal */
  handleHeaderKeyDown(event: KeyboardEvent, headerButton: HTMLElement): void {
    const mode = this.navigation();
    if (!mode) {
      return;
    }

    const key = event.key;
    if (key !== 'ArrowDown' && key !== 'ArrowUp' && key !== 'Home' && key !== 'End') {
      return;
    }

    const headers = this.getDirectHeaderButtons();
    const currentIndex = headers.indexOf(headerButton);
    if (currentIndex === -1 || headers.length === 0) {
      return;
    }

    let nextIndex = currentIndex;
    if (key === 'Home') {
      nextIndex = 0;
    } else if (key === 'End') {
      nextIndex = headers.length - 1;
    } else if (key === 'ArrowDown') {
      if (currentIndex < headers.length - 1) {
        nextIndex = currentIndex + 1;
      } else if (mode === 'circular') {
        nextIndex = 0;
      }
    } else if (key === 'ArrowUp') {
      if (currentIndex > 0) {
        nextIndex = currentIndex - 1;
      } else if (mode === 'circular') {
        nextIndex = headers.length - 1;
      }
    }

    event.preventDefault();
    if (nextIndex !== currentIndex) {
      headers[nextIndex]?.focus();
    }
  }

  private getDirectHeaderButtons(): HTMLElement[] {
    return Array.from(
      this.hostElement.querySelectorAll<HTMLButtonElement>(HEADER_BUTTON_SELECTOR),
    ).filter((btn) => btn.closest('fui-accordion') === this.hostElement);
  }
}

function updateOpenItems(
  value: unknown,
  previousOpenItems: readonly unknown[],
  multiple: boolean,
  collapsible: boolean,
): readonly unknown[] {
  if (multiple) {
    if (previousOpenItems.includes(value)) {
      if (previousOpenItems.length > 1 || collapsible) {
        return previousOpenItems.filter((item) => item !== value);
      }
      return previousOpenItems;
    }
    return [...previousOpenItems, value];
  }

  if (previousOpenItems[0] === value) {
    return collapsible ? [] : previousOpenItems;
  }

  return [value];
}
