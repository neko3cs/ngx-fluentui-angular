import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FuiAccordion,
  FuiAccordionHeader,
  FuiAccordionItem,
  FuiAccordionPanel,
} from '@neko3cs/ngx-fluentui-angular/accordion';
import { ACCORDION_HEADER_SIZES } from './accordion-options';

@Component({
  selector: 'sb-accordion-matrix',
  imports: [FuiAccordion, FuiAccordionItem, FuiAccordionHeader, FuiAccordionPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './accordion-matrix.html',
})
export class AccordionMatrix {
  protected readonly sizes = ACCORDION_HEADER_SIZES;
  protected readonly sizeOpenItems = signal<readonly unknown[]>(['small', 'medium']);
  protected readonly endOpenItems = signal<readonly unknown[]>(['1']);
}
