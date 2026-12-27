import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FUI_ACCORDION_CONTEXT,
  FUI_ACCORDION_ITEM_CONTEXT,
  type FuiAccordionItemContext,
} from './accordion-context';

/**
 * Fluent 2 AccordionItem following `@fluentui/react-accordion` v9.
 *
 * Wraps a `FuiAccordionHeader` and `FuiAccordionPanel` pair and associates them
 * with a unique `value` tracked by the parent `FuiAccordion`.
 */
@Component({
  selector: 'fui-accordion-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './accordion-item.html',
  providers: [
    {
      provide: FUI_ACCORDION_ITEM_CONTEXT,
      useFactory: (): FuiAccordionItemContext => {
        const item = inject(FuiAccordionItem);
        return {
          value: item.value,
          disabled: item.disabled,
          open: item.open,
          headerId: item.headerId,
          panelId: item.panelId,
        };
      },
    },
  ],
  host: {
    class: 'fui-accordion-item',
    '[class.fui-accordion-item--open]': 'open()',
    '[class.fui-accordion-item--disabled]': 'disabled()',
  },
})
export class FuiAccordionItem {
  private readonly accordion = inject(FUI_ACCORDION_CONTEXT);
  private readonly idGenerator = inject(FuiIdGenerator);
  private readonly baseId = this.idGenerator.next('fui-accordion');

  /** Unique identifier for this accordion item within its parent `FuiAccordion`. */
  readonly value = input.required<unknown>();

  /** Disables toggling this accordion item. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Whether this accordion item is currently expanded. */
  readonly open = computed(() => this.accordion.openItems().includes(this.value()));

  /** @internal */
  readonly headerId = computed(() => `${this.baseId}-header`);

  /** @internal */
  readonly panelId = computed(() => `${this.baseId}-panel`);
}
