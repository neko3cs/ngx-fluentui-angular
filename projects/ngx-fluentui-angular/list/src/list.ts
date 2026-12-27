import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import {
  calculateFuiListItemRole,
  calculateFuiListRole,
  FUI_LIST_CONTEXT,
  type FuiListContext,
  type FuiListNavigationMode,
  type FuiListSelectionChangeData,
  type FuiListSelectionItemId,
  type FuiListSelectionMode,
} from './list-context';
import { FuiListItem } from './list-item';

const FOCUSABLE_DESCENDANT_SELECTOR =
  'a[href], button:not(:disabled), input:not(:disabled):not([tabindex="-1"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

@Component({
  selector: 'ul[fuiList], fui-list',
  templateUrl: './list.html',
  styleUrl: './list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: FUI_LIST_CONTEXT,
      useFactory: (): FuiListContext => inject<FuiList>(forwardRef(() => FuiList)).listContext,
    },
  ],
  host: {
    class: 'fui-list',
    '[attr.role]': 'resolvedRole()',
    '[attr.aria-multiselectable]': 'selectionMode() === "multiselect" ? "true" : null',
  },
})
/**
 * Fluent 2 List container (`ul[fuiList]` / `fui-list`).
 * Automatically switches ARIA roles (`list` / `listbox` / `grid`) and roving keyboard navigation
 * based on `selectionMode` and `navigationMode`.
 */
export class FuiList {
  readonly items = contentChildren(FuiListItem);

  readonly navigationMode = input<FuiListNavigationMode | undefined>(undefined);
  readonly selectionMode = input<FuiListSelectionMode | undefined>(undefined);
  readonly role = input<string | undefined>(undefined);

  readonly selectedItems = model<readonly FuiListSelectionItemId[]>([]);
  readonly selectionChange = output<FuiListSelectionChangeData>();

  private readonly activeValueState = signal<FuiListSelectionItemId | null>(null);

  protected readonly resolvedRole = computed(
    () =>
      this.role() ??
      calculateFuiListRole(this.navigationMode(), this.selectionMode() !== undefined),
  );

  private readonly listItemRole = computed(() => calculateFuiListItemRole(this.resolvedRole()));

  readonly listContext: FuiListContext = {
    navigationMode: this.navigationMode,
    selectionMode: this.selectionMode,
    listItemRole: this.listItemRole,
    activeValue: this.activeValueState.asReadonly(),
    isSelected: (value) => this.selectedItems().includes(value),
    toggleItem: (value, event) => this.toggleItem(value, event),
    setActiveValue: (value) => this.activeValueState.set(value),
    isFirstItem: (value) => this.items()[0]?.resolvedValue() === value,
    handleItemKeydown: (value, itemElement, event) =>
      this.handleItemKeydown(value, itemElement, event),
  };

  private toggleItem(value: FuiListSelectionItemId, event: Event): void {
    const mode = this.selectionMode();
    if (!mode) {
      return;
    }
    const current = this.selectedItems();
    const isSelected = current.includes(value);
    let next: readonly FuiListSelectionItemId[];
    if (mode === 'single') {
      next = isSelected ? [] : [value];
    } else {
      next = isSelected ? current.filter((id) => id !== value) : [...current, value];
    }
    this.selectedItems.set(next);
    this.selectionChange.emit({ event, selectedItems: next });
  }

  private handleItemKeydown(
    _value: FuiListSelectionItemId,
    itemElement: HTMLElement,
    event: KeyboardEvent,
  ): void {
    const allItems = this.items();
    const currentIndex = allItems.findIndex(
      (item) => item.elementRef.nativeElement === itemElement,
    );
    if (currentIndex < 0) {
      return;
    }

    const target = event.target as HTMLElement | null;
    const isDirectTarget = target === itemElement;
    const mode = this.navigationMode();

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = allItems[currentIndex + 1];
      if (next) {
        this.activeValueState.set(next.resolvedValue());
        next.elementRef.nativeElement.focus();
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = allItems[currentIndex - 1];
      if (prev) {
        this.activeValueState.set(prev.resolvedValue());
        prev.elementRef.nativeElement.focus();
      }
      return;
    }

    if (event.key === 'Home' && isDirectTarget) {
      event.preventDefault();
      const first = allItems[0];
      if (first) {
        this.activeValueState.set(first.resolvedValue());
        first.elementRef.nativeElement.focus();
      }
      return;
    }

    if (event.key === 'End' && isDirectTarget) {
      event.preventDefault();
      const last = allItems[allItems.length - 1];
      if (last) {
        this.activeValueState.set(last.resolvedValue());
        last.elementRef.nativeElement.focus();
      }
      return;
    }

    if (mode === 'composite') {
      const innerFocusables = Array.from(
        itemElement.querySelectorAll<HTMLElement>(FOCUSABLE_DESCENDANT_SELECTOR),
      );

      if (event.key === 'ArrowRight') {
        if (isDirectTarget && innerFocusables.length > 0) {
          event.preventDefault();
          innerFocusables[0].focus();
        } else if (!isDirectTarget && target) {
          const innerIdx = innerFocusables.indexOf(target);
          if (innerIdx >= 0 && innerIdx < innerFocusables.length - 1) {
            event.preventDefault();
            innerFocusables[innerIdx + 1].focus();
          }
        }
        return;
      }

      if (event.key === 'ArrowLeft' && !isDirectTarget && target) {
        event.preventDefault();
        const innerIdx = innerFocusables.indexOf(target);
        if (innerIdx > 0) {
          innerFocusables[innerIdx - 1].focus();
        } else {
          itemElement.focus();
        }
        return;
      }

      if (event.key === 'Escape' && !isDirectTarget) {
        event.preventDefault();
        itemElement.focus();
      }
    }
  }
}
