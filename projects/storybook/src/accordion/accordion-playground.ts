import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import {
  FuiAccordion,
  FuiAccordionHeader,
  type FuiAccordionHeaderExpandIconPosition,
  type FuiAccordionHeaderSize,
  FuiAccordionItem,
  FuiAccordionPanel,
} from '@neko3cs/ngx-fluentui-angular/accordion';

@Component({
  selector: 'sb-accordion-playground',
  imports: [FuiAccordion, FuiAccordionItem, FuiAccordionHeader, FuiAccordionPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './accordion-playground.html',
})
export class AccordionPlayground {
  readonly multiple = input(false);
  readonly collapsible = input(true);
  readonly size = input<FuiAccordionHeaderSize>('medium');
  readonly expandIconPosition = input<FuiAccordionHeaderExpandIconPosition>('start');
  readonly inline = input(false);
  readonly disabledSecond = input(false);

  protected readonly openItems = signal<readonly unknown[]>(['1']);
}
