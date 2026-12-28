import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import {
  computeNextCheckedItems,
  computeNextOpenItems,
  FUI_TREE_LEVEL_CONTEXT,
  FUI_TREE_ROOT_CONTEXT,
  type FuiTreeAppearance,
  type FuiTreeCheckedChangeData,
  type FuiTreeCheckedValue,
  type FuiTreeItemValue,
  type FuiTreeLevelContext,
  type FuiTreeNavigationData,
  type FuiTreeNavigationMode,
  type FuiTreeOpenChangeData,
  type FuiTreeOpenChangeType,
  type FuiTreeRootContext,
  type FuiTreeSelectionMode,
  type FuiTreeSize,
} from './tree-context';
import { handleTreeItemKeydown } from './tree-navigation';

@Component({
  selector: 'fui-flat-tree',
  templateUrl: './tree-content.html',
  styleUrl: './tree.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: FUI_TREE_ROOT_CONTEXT,
      useFactory: () => inject(forwardRef(() => FuiFlatTree)).rootContext,
    },
    {
      provide: FUI_TREE_LEVEL_CONTEXT,
      useValue: { level: signal(1).asReadonly() } satisfies FuiTreeLevelContext,
    },
  ],
  host: {
    class: 'fui-flat-tree',
    '[attr.role]': 'hostRole()',
  },
})
/**
 * Fluent 2 flat-data Tree (`fui-flat-tree`).
 * Renders a flat list of `FuiFlatTreeItem` nodes whose hierarchy is expressed via `level`,
 * `setSize`, and `posInSet` (typically computed by `createFuiHeadlessFlatTree()`).
 */
export class FuiFlatTree {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly appearance = input<FuiTreeAppearance>('subtle');
  readonly size = input<FuiTreeSize>('medium');
  readonly selectionMode = input<FuiTreeSelectionMode | undefined>(undefined);
  readonly navigationMode = input<FuiTreeNavigationMode>('tree');

  readonly openItems = model<readonly FuiTreeItemValue[]>([]);
  readonly checkedItems = model<ReadonlyMap<FuiTreeItemValue, FuiTreeCheckedValue>>(new Map());

  readonly openChange = output<FuiTreeOpenChangeData>();
  readonly checkedChange = output<FuiTreeCheckedChangeData>();
  readonly navigation = output<FuiTreeNavigationData>();

  private readonly activeValueState = signal<FuiTreeItemValue | null>(null);
  private readonly openChangeListeners = new Set<(data: FuiTreeOpenChangeData) => void>();

  protected readonly hostRole = computed(() =>
    this.navigationMode() === 'treegrid' ? 'treegrid' : 'tree',
  );

  readonly rootContext: FuiTreeRootContext = {
    appearance: this.appearance,
    size: this.size,
    selectionMode: this.selectionMode,
    navigationMode: this.navigationMode,
    openItems: this.openItems,
    checkedItems: this.checkedItems,
    activeValue: this.activeValueState.asReadonly(),
    isOpen: (value) => this.openItems().includes(value),
    getChecked: (value) => this.checkedItems().get(value) ?? false,
    requestOpenChange: (value, open, type, event) =>
      this.handleOpenChange(value, open, type, event),
    requestCheckedChange: (value, event) => this.handleCheckedChange(value, event),
    setActiveValue: (value) => this.activeValueState.set(value),
    handleItemKeydown: (value, itemElement, event) =>
      handleTreeItemKeydown(this.elementRef.nativeElement, value, itemElement, event, {
        isOpen: (v) => this.openItems().includes(v),
        requestOpenChange: (v, open, type, ev) => this.handleOpenChange(v, open, type, ev),
        setActiveValue: (v) => this.activeValueState.set(v),
        onNavigate: (v, type, ev) => this.navigation.emit({ value: v, type, event: ev }),
      }),
    registerOpenChangeListener: (listener) => {
      this.openChangeListeners.add(listener);
      return () => this.openChangeListeners.delete(listener);
    },
  };

  private handleOpenChange(
    value: FuiTreeItemValue,
    open: boolean,
    type: FuiTreeOpenChangeType,
    event: Event,
  ): void {
    const next = computeNextOpenItems(this.openItems(), value, open);
    const data: FuiTreeOpenChangeData = { value, open, openItems: next, type, event };
    this.openItems.set(next);
    this.openChange.emit(data);
    for (const listener of this.openChangeListeners) {
      listener(data);
    }
  }

  private handleCheckedChange(value: FuiTreeItemValue, event: Event): void {
    const mode = this.selectionMode();
    if (!mode) {
      return;
    }
    const { checked, checkedItems } = computeNextCheckedItems(this.checkedItems(), value, mode);
    this.checkedItems.set(checkedItems);
    this.checkedChange.emit({ value, checked, checkedItems, selectionMode: mode, event });
  }
}
