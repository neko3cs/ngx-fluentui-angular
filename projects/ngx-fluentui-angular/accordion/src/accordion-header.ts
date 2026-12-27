import { Directionality } from '@angular/cdk/bidi';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import {
  FUI_ACCORDION_CONTEXT,
  FUI_ACCORDION_ITEM_CONTEXT,
  type FuiAccordionHeaderExpandIconPosition,
  type FuiAccordionHeaderSize,
} from './accordion-context';

/**
 * Fluent 2 AccordionHeader following `@fluentui/react-accordion` v9.
 *
 * Renders the toggle button for an `FuiAccordionItem` with `aria-expanded`,
 * `aria-controls`, optional leading icon (`[fuiAccordionHeaderIcon]`),
 * and configurable expand icon (`[fuiAccordionHeaderExpandIcon]`).
 */
@Component({
  selector: 'fui-accordion-header',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './accordion-header.html',
  host: {
    class: 'fui-accordion-header',
    '[class.fui-accordion-header--inline]': 'inline()',
    '[class.fui-accordion-header--disabled]': 'disabled()',
  },
})
export class FuiAccordionHeader {
  private readonly accordion = inject(FUI_ACCORDION_CONTEXT);
  private readonly item = inject(FUI_ACCORDION_ITEM_CONTEXT);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly directionality = inject(Directionality, { optional: true });

  /** Header typography and height scale. Defaults to `'medium'`. */
  readonly size = input<FuiAccordionHeaderSize>('medium');

  /** Placement of the expand chevron relative to header content. Defaults to `'start'`. */
  readonly expandIconPosition = input<FuiAccordionHeaderExpandIconPosition>('start');

  /** Renders the header as an inline element instead of full width. */
  readonly inline = input(false, { transform: booleanAttribute });

  /** Hides the expand icon slot completely (equivalent to React `expandIcon={null}`). */
  readonly hideExpandIcon = input(false, { transform: booleanAttribute });

  /** @internal */
  protected readonly open = this.item.open;

  /** @internal */
  protected readonly disabled = this.item.disabled;

  /** @internal */
  protected readonly headerId = this.item.headerId;

  /** @internal */
  protected readonly panelId = this.item.panelId;

  /**
   * Matches React v9 `useAccordionHeaderBase_unstable`:
   * marks the button `aria-disabled="true"` (still focusable) when the accordion
   * is not collapsible and this is the only open item.
   * @internal
   */
  protected readonly disabledFocusable = computed(
    () =>
      !this.disabled() &&
      !this.accordion.collapsible() &&
      this.accordion.openItems().length === 1 &&
      this.open(),
  );

  /** @internal */
  protected readonly expandIconTransform = computed(() => {
    const isOpen = this.open();
    if (this.expandIconPosition() === 'end') {
      return `rotate(${isOpen ? -90 : 90}deg)`;
    }
    const isRtl = this.isRtl();
    return `rotate(${isOpen ? 90 : isRtl ? 180 : 0}deg)`;
  });

  /** @internal */
  protected onClick(event: MouseEvent): void {
    if (this.disabled() || this.disabledFocusable()) {
      return;
    }
    this.accordion.requestToggle(this.item.value(), event);
  }

  /** @internal */
  protected onKeyDown(event: KeyboardEvent): void {
    this.accordion.handleHeaderKeyDown(event, event.currentTarget as HTMLElement);
  }

  private isRtl(): boolean {
    const dirAttr = this.hostElement.closest?.('[dir]')?.getAttribute('dir');
    if (dirAttr === 'rtl' || dirAttr === 'ltr') {
      return dirAttr === 'rtl';
    }
    return this.directionality?.value === 'rtl';
  }
}
