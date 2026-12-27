import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
} from '@fluentui/react-components';
import { ACCORDION_HEADER_SIZES } from './accordion-options';

export interface ReactAccordionPlaygroundProps {
  multiple: boolean;
  collapsible: boolean;
  size: 'small' | 'medium' | 'large' | 'extra-large';
  expandIconPosition: 'start' | 'end';
  inline: boolean;
  disabledSecond: boolean;
}

export function ReactAccordionPlayground({
  multiple,
  collapsible,
  size,
  expandIconPosition,
  inline,
  disabledSecond,
}: ReactAccordionPlaygroundProps) {
  return (
    <Accordion defaultOpenItems="1" multiple={multiple} collapsible={collapsible}>
      <AccordionItem value="1">
        <AccordionHeader size={size} expandIconPosition={expandIconPosition} inline={inline}>
          Accordion Header 1
        </AccordionHeader>
        <AccordionPanel>Accordion Panel 1</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="2" disabled={disabledSecond}>
        <AccordionHeader size={size} expandIconPosition={expandIconPosition} inline={inline}>
          Accordion Header 2
        </AccordionHeader>
        <AccordionPanel>Accordion Panel 2</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="3">
        <AccordionHeader size={size} expandIconPosition={expandIconPosition} inline={inline}>
          Accordion Header 3
        </AccordionHeader>
        <AccordionPanel>Accordion Panel 3</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}

export function ReactAccordionMatrix() {
  return (
    <div className="sb-stack">
      <div className="sb-section">
        <span className="sb-section-label">Header sizes</span>
        <Accordion defaultOpenItems={['small', 'medium']} multiple collapsible>
          {ACCORDION_HEADER_SIZES.map((size) => (
            <AccordionItem key={size} value={size}>
              <AccordionHeader size={size}>Header ({size})</AccordionHeader>
              <AccordionPanel>Panel for {size}</AccordionPanel>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <div className="sb-section">
        <span className="sb-section-label">Expand icon end + Icon + Disabled</span>
        <Accordion defaultOpenItems="1" collapsible>
          <AccordionItem value="1">
            <AccordionHeader expandIconPosition="end" icon={<span>★</span>}>
              End chevron with icon
            </AccordionHeader>
            <AccordionPanel>Expanded panel content</AccordionPanel>
          </AccordionItem>
          <AccordionItem value="2" disabled>
            <AccordionHeader expandIconPosition="end">Disabled item</AccordionHeader>
            <AccordionPanel>Disabled panel content</AccordionPanel>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
