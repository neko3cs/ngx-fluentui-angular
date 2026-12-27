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
  };

  private handleOpenChange(
    value: FuiTreeItemValue,
    open: boolean,
    type: FuiTreeOpenChangeType,
    event: Event,
  ): void {
    const current = this.openItems();
    const exists = current.includes(value);
    const next = open
      ? exists
        ? current
        : [...current, value]
      : exists
        ? current.filter((v) => v !== value)
        : current;
    this.openItems.set(next);
    this.openChange.emit({ value, open, openItems: next, type, event });
  }

  private handleCheckedChange(value: FuiTreeItemValue, event: Event): void {
    const mode = this.selectionMode();
    if (!mode) {
      return;
    }
    const prev = this.checkedItems();
    const next = new Map(prev);
    let nextChecked: FuiTreeCheckedValue;
    if (mode === 'single') {
      const wasChecked = prev.get(value) === true;
      next.clear();
      nextChecked = !wasChecked;
      if (nextChecked) {
        next.set(value, true);
      }
    } else {
      nextChecked = prev.get(value) !== true;
      if (nextChecked) {
        next.set(value, true);
      } else {
        next.delete(value);
      }
    }
    this.checkedItems.set(next);
    this.checkedChange.emit({
      value,
      checked: nextChecked,
      checkedItems: next,
      selectionMode: mode,
      event,
    });
  }
}
