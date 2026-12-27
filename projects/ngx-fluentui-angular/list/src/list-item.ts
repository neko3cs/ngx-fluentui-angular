import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  ViewEncapsulation,
} from '@angular/core';
import {
  FUI_LIST_CONTEXT,
  type FuiListItemActionData,
  type FuiListSelectionItemId,
} from './list-context';

let nextListItemId = 0;

@Component({
  selector: 'li[fuiListItem], fui-list-item',
  templateUrl: './list-item.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'fui-list-item',
    '[class.fui-list-item--interactive]': 'isInteractive()',
    '[class.fui-list-item--selected]': 'isSelected()',
    '[class.fui-list-item--disabled]': 'isDisabled()',
    '[attr.role]': 'resolvedRole()',
    '[attr.aria-selected]': 'isSelectable() ? isSelected() : null',
    '[attr.aria-disabled]': 'isDisabled() ? "true" : null',
    '[attr.tabindex]': 'tabIndex()',
    '[attr.data-fui-list-item-value]': 'resolvedValue()',
    '(click)': 'onClick($event)',
    '(focus)': 'onFocus()',
    '(keydown)': 'onKeydown($event)',
  },
})
/**
 * Item inside `FuiList` (`li[fuiListItem]` / `fui-list-item`).
 * Emits `itemAction` on click or Enter; unless prevented via `preventDefault()`,
 * primary activation also toggles selection when `FuiList.selectionMode` is active.
 */
export class FuiListItem {
  readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly listContext = inject(FUI_LIST_CONTEXT, { optional: true });
  private readonly fallbackValue = `fui-list-item-${++nextListItemId}`;

  readonly value = input<FuiListSelectionItemId | undefined>(undefined);
  readonly disabledSelection = input(false, { transform: booleanAttribute });
  readonly checkmark = input<boolean | undefined>(undefined);
  readonly role = input<string | undefined>(undefined);

  readonly itemAction = output<FuiListItemActionData>();

  readonly resolvedValue = computed<FuiListSelectionItemId>(
    () => this.value() ?? this.fallbackValue,
  );

  protected readonly isSelectable = computed(() => this.listContext?.selectionMode() !== undefined);

  protected readonly isNavigable = computed(
    () => this.isSelectable() || this.listContext?.navigationMode() !== undefined,
  );

  protected readonly isInteractive = computed(() => this.isSelectable() || this.isNavigable());

  protected readonly isSelected = computed(
    () => this.listContext?.isSelected(this.resolvedValue()) ?? false,
  );

  protected readonly isDisabled = computed(() => this.isSelectable() && this.disabledSelection());

  protected readonly showCheckmark = computed(() => {
    const explicit = this.checkmark();
    if (explicit !== undefined) {
      return explicit;
    }
    return this.isSelectable();
  });

  protected readonly resolvedRole = computed(
    () => this.role() ?? this.listContext?.listItemRole() ?? 'listitem',
  );

  protected readonly tabIndex = computed<number | null>(() => {
    if (!this.isNavigable()) {
      return null;
    }
    const active = this.listContext?.activeValue();
    if (active === null || active === undefined) {
      return this.listContext?.isFirstItem(this.resolvedValue()) ? 0 : -1;
    }
    return active === this.resolvedValue() ? 0 : -1;
  });

  protected onFocus(): void {
    if (this.isNavigable()) {
      this.listContext?.setActiveValue(this.resolvedValue());
    }
  }

  protected onCheckmarkClick(event: Event): void {
    event.stopPropagation();
    if (!this.isSelectable() || this.disabledSelection()) {
      return;
    }
    this.listContext?.setActiveValue(this.resolvedValue());
    this.listContext?.toggleItem(this.resolvedValue(), event);
  }

  protected onClick(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest('[data-fui-list-checkmark]')) {
      return;
    }
    if (target && target !== this.elementRef.nativeElement) {
      const interactiveChild = target.closest(
        'button, a[href], input, select, textarea, [role="button"]',
      );
      if (interactiveChild && interactiveChild !== this.elementRef.nativeElement) {
        return;
      }
    }
    if (this.isNavigable()) {
      this.listContext?.setActiveValue(this.resolvedValue());
    }
    this.triggerAction(event);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    const isDirectTarget = target === this.elementRef.nativeElement;

    if (isDirectTarget) {
      if (event.key === ' ') {
        if (this.isSelectable()) {
          event.preventDefault();
          if (!this.disabledSelection()) {
            this.listContext?.toggleItem(this.resolvedValue(), event);
          }
          return;
        }
        if (this.isNavigable()) {
          event.preventDefault();
          this.triggerAction(event);
          return;
        }
      }

      if (event.key === 'Enter' && this.isNavigable()) {
        event.preventDefault();
        this.triggerAction(event);
        return;
      }
    }

    if (this.isNavigable()) {
      this.listContext?.handleItemKeydown(
        this.resolvedValue(),
        this.elementRef.nativeElement,
        event,
      );
    }
  }

  private triggerAction(event: Event): void {
    let prevented = false;
    this.itemAction.emit({
      event,
      value: this.resolvedValue(),
      preventDefault: () => {
        prevented = true;
      },
    });
    if (prevented) {
      return;
    }
    if (this.isSelectable() && !this.disabledSelection()) {
      this.listContext?.toggleItem(this.resolvedValue(), event);
    }
  }
}
