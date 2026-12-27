import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject } from '@angular/core';
import { FUI_ACCORDION_ITEM_CONTEXT } from './accordion-context';

/**
 * Fluent 2 AccordionPanel following `@fluentui/react-accordion` v9.
 *
 * Displays collapsible content associated with its sibling `FuiAccordionHeader`.
 */
@Component({
  selector: 'fui-accordion-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './accordion-panel.html',
  host: {
    class: 'fui-accordion-panel',
    role: 'region',
    '[attr.id]': 'panelId()',
    '[attr.aria-labelledby]': 'headerId()',
    '[hidden]': '!open()',
    '[attr.inert]': "!open() ? '' : null",
    '[attr.tabindex]': '!open() ? -1 : null',
  },
})
export class FuiAccordionPanel {
  private readonly item = inject(FUI_ACCORDION_ITEM_CONTEXT);

  /** @internal */
  protected readonly open = this.item.open;

  /** @internal */
  protected readonly headerId = this.item.headerId;

  /** @internal */
  protected readonly panelId = this.item.panelId;
}
