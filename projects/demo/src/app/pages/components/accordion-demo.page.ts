import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  FuiAccordion,
  FuiAccordionHeader,
  FuiAccordionItem,
  FuiAccordionPanel,
} from '@neko3cs/ngx-fluentui-angular/accordion';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiAccordion, FuiAccordionItem, FuiAccordionHeader, FuiAccordionPanel],
  selector: 'app-accordion-demo-page',
  templateUrl: './accordion-demo.page.html',
})
export class AccordionDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly basicOpenItems = signal<readonly unknown[]>(['1']);
  protected readonly multiOpenItems = signal<readonly unknown[]>(['1', '2']);
  protected readonly navOpenItems = signal<readonly unknown[]>(['1']);
}
