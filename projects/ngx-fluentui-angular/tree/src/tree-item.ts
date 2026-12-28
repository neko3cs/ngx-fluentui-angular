import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  ElementRef,
  forwardRef,
  inject,
  input,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FUI_TREE_ITEM_CONTEXT,
  FUI_TREE_LEVEL_CONTEXT,
  FUI_TREE_ROOT_CONTEXT,
  type FuiTreeCheckedValue,
  type FuiTreeItemContext,
  type FuiTreeItemType,
  type FuiTreeItemValue,
  type FuiTreeOpenChangeData,
  type FuiTreeOpenChangeType,
} from './tree-context';

@Component({
  selector: 'fui-tree-item',
  templateUrl: './tree-content.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: FUI_TREE_ITEM_CONTEXT,
      useFactory: (): FuiTreeItemContext => inject(forwardRef(() => FuiTreeItem)).itemContext,
    },
  ],
  host: {
    class: 'fui-tree-item',
    role: 'treeitem',
    '[class.fui-tree-item--branch]': 'itemType() === "branch"',
    '[class.fui-tree-item--leaf]': 'itemType() === "leaf"',
    '[class.fui-tree-item--open]': 'isOpen()',
    '[attr.aria-expanded]': 'itemType() === "branch" ? isOpen() : null',
    '[attr.aria-level]': 'resolvedLevel()',
    '[attr.aria-setsize]': 'resolvedSetSize()',
    '[attr.aria-posinset]': 'resolvedPosInSet()',
    '[attr.aria-checked]': 'ariaChecked()',
    '[attr.tabindex]': 'tabIndex()',
    '[attr.data-fui-tree-item-value]': 'resolvedValue()',
    '[attr.data-fui-tree-item-value-type]': 'valueType()',
    '[style.--fluent-TreeItem--level]': 'resolvedLevel()',
    '(click)': 'onClick($event)',
    '(focus)': 'onFocus()',
    '(keydown)': 'onKeydown($event)',
  },
})
/**
 * Tree item (`fui-tree-item`) participating in `FuiTree` ARIA hierarchy, expansion, selection,
 * and roving keyboard navigation.
 */
export class FuiTreeItem {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly rootContext = inject(FUI_TREE_ROOT_CONTEXT, { optional: true });
  private readonly levelContext = inject(FUI_TREE_LEVEL_CONTEXT, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly fallbackValue = inject(FuiIdGenerator).next('tree-item');

  readonly itemType = input<FuiTreeItemType>('leaf');
  readonly value = input<FuiTreeItemValue | undefined>(undefined);
  readonly parentValue = input<FuiTreeItemValue | undefined>(undefined);
  readonly open = input<boolean | undefined>(undefined);
  readonly level = input<number | undefined>(undefined);
  readonly setSize = input<number | undefined>(undefined);
  readonly posInSet = input<number | undefined>(undefined);

  /** Emits whenever this branch item opens or closes (supports per-branch lazy loading). */
  readonly openChange = output<FuiTreeOpenChangeData>();

  constructor() {
    if (this.rootContext) {
      const unsubscribe = this.rootContext.registerOpenChangeListener((data) => {
        if (data.value === this.resolvedValue()) {
          this.openChange.emit(data);
        }
      });
      this.destroyRef.onDestroy(unsubscribe);
    }
  }

  readonly resolvedValue = computed<FuiTreeItemValue>(() => this.value() ?? this.fallbackValue);

  protected readonly valueType = computed(() =>
    typeof this.resolvedValue() === 'number' ? 'number' : 'string',
  );

  protected readonly resolvedLevel = computed(
    () => this.level() ?? this.levelContext?.level() ?? 1,
  );

  protected readonly isOpen = computed(() => {
    const explicit = this.open();
    if (explicit !== undefined) {
      return explicit;
    }
    return this.rootContext?.isOpen(this.resolvedValue()) ?? false;
  });

  protected readonly checked = computed<FuiTreeCheckedValue>(
    () => this.rootContext?.getChecked(this.resolvedValue()) ?? false,
  );

  protected readonly ariaChecked = computed<string | null>(() => {
    if (!this.rootContext?.selectionMode()) {
      return null;
    }
    const val = this.checked();
    return val === 'mixed' ? 'mixed' : val ? 'true' : 'false';
  });

  protected readonly resolvedSetSize = computed<number | null>(() => {
    const explicit = this.setSize();
    if (explicit !== undefined) {
      return explicit;
    }
    const size = this.levelContext?.getSetSize?.();
    return size && size > 0 ? size : null;
  });

  protected readonly resolvedPosInSet = computed<number | null>(() => {
    const explicit = this.posInSet();
    if (explicit !== undefined) {
      return explicit;
    }
    const pos = this.levelContext?.getPosInSet?.(this.resolvedValue());
    return pos && pos > 0 ? pos : null;
  });

  protected readonly tabIndex = computed(() => {
    const active = this.rootContext?.activeValue();
    if (active === null || active === undefined) {
      return this.resolvedLevel() === 1 && (this.resolvedPosInSet() ?? 1) === 1 ? 0 : -1;
    }
    return active === this.resolvedValue() ? 0 : -1;
  });

  readonly itemContext: FuiTreeItemContext = {
    value: this.resolvedValue,
    itemType: this.itemType,
    isOpen: this.isOpen,
    level: this.resolvedLevel,
    checked: this.checked,
    toggleOpen: (type, event) => this.toggleOpen(type, event),
    toggleChecked: (event) => this.toggleChecked(event),
  };

  protected onFocus(): void {
    this.rootContext?.setActiveValue(this.resolvedValue());
  }

  protected onClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target || target.closest('[role="treeitem"]') !== this.elementRef.nativeElement) {
      return;
    }
    if (target.closest('[data-fui-tree-stop-click]')) {
      return;
    }
    this.rootContext?.setActiveValue(this.resolvedValue());
    if (this.itemType() === 'branch') {
      this.toggleOpen('Click', event);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (target !== this.elementRef.nativeElement) {
      return;
    }
    if (event.key === 'Enter' && this.itemType() === 'branch') {
      event.preventDefault();
      this.toggleOpen('Enter', event);
      return;
    }
    if (event.key === ' ' && this.rootContext?.selectionMode()) {
      event.preventDefault();
      this.toggleChecked(event);
      return;
    }
    this.rootContext?.handleItemKeydown(this.resolvedValue(), this.elementRef.nativeElement, event);
  }

  private toggleOpen(type: FuiTreeOpenChangeType, event: Event): void {
    if (this.itemType() !== 'branch') {
      return;
    }
    this.rootContext?.requestOpenChange(this.resolvedValue(), !this.isOpen(), type, event);
  }

  private toggleChecked(event: Event): void {
    this.rootContext?.requestCheckedChange(this.resolvedValue(), event);
  }
}

@Component({
  selector: 'fui-flat-tree-item',
  templateUrl: './tree-content.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: FUI_TREE_ITEM_CONTEXT,
      useFactory: (): FuiTreeItemContext => inject(forwardRef(() => FuiFlatTreeItem)).itemContext,
    },
  ],
})
export class FuiFlatTreeItem extends FuiTreeItem {}
