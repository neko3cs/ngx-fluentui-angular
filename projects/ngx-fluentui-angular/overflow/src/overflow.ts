import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import {
  FUI_OVERFLOW_CONTEXT,
  type FuiOverflowAxis,
  type FuiOverflowContext,
  type FuiOverflowDirection,
  type FuiOverflowDividerEntry,
  type FuiOverflowGroupState,
  type FuiOverflowItemEntry,
} from './overflow-context';

/**
 * Fluent 2 Overflow directive following `@fluentui/react-overflow` v9.
 *
 * Apply directly to any flex container (`<div fuiOverflow>`, `<fui-toolbar fuiOverflow>`,
 * `<fui-tab-list fuiOverflow>`, `<fui-breadcrumb fuiOverflow>`) to automatically hide
 * lower-priority `[fuiOverflowItem]` children when available space shrinks.
 *
 * SSR-safe: on the server, all items remain visible (`overflowCount() === 0`).
 */
@Directive({
  selector: '[fuiOverflow]',
  exportAs: 'fuiOverflow',
  providers: [
    {
      provide: FUI_OVERFLOW_CONTEXT,
      useFactory: (): FuiOverflowContext => {
        const overflow = inject(FuiOverflow);
        return {
          itemVisibility: overflow.itemVisibility,
          groupVisibility: overflow.groupVisibility,
          overflowCount: overflow.overflowCount,
          hasOverflow: overflow.hasOverflow,
          isItemVisible: (id) => overflow.isItemVisible(id),
          isGroupVisible: (groupId) => overflow.isGroupVisible(groupId),
          registerItem: (entry) => overflow.registerItem(entry),
          unregisterItem: (id) => overflow.unregisterItem(id),
          registerDivider: (entry) => overflow.registerDivider(entry),
          unregisterDivider: (el) => overflow.unregisterDivider(el),
          registerOverflowMenu: (el) => overflow.registerOverflowMenu(el),
          unregisterOverflowMenu: (el) => overflow.unregisterOverflowMenu(el),
          update: () => overflow.update(),
        };
      },
    },
  ],
  host: {
    class: 'fui-overflow',
  },
})
export class FuiOverflow {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  /** Axis along which overflow is measured (`'horizontal' | 'vertical'`). Defaults to `'horizontal'`. */
  readonly overflowAxis = input<FuiOverflowAxis>('horizontal');

  /** Side from which equal-priority items overflow first (`'end' | 'start'`). Defaults to `'end'`. */
  readonly overflowDirection = input<FuiOverflowDirection>('end');

  /** Extra buffer in pixels subtracted from available container size. Defaults to `10`. */
  readonly padding = input(10, { transform: numberAttribute });

  /** Minimum number of items guaranteed to stay visible. Defaults to `0`. */
  readonly minimumVisible = input(0, { transform: numberAttribute });

  private readonly items = new Map<string, FuiOverflowItemEntry>();
  private readonly itemSizes = new Map<string, number>();
  private readonly dividers = new Map<HTMLElement, FuiOverflowDividerEntry>();
  private readonly dividerSizes = new Map<HTMLElement, number>();
  private overflowMenuElement: HTMLElement | null = null;
  private overflowMenuSize = 0;
  private resizeObserver: ResizeObserver | null = null;
  private scheduled = false;
  private destroyed = false;

  private readonly itemVisibilityState = signal<Readonly<Record<string, boolean>>>({});
  private readonly groupVisibilityState = signal<Readonly<Record<string, FuiOverflowGroupState>>>(
    {},
  );

  /** Map of item ID to boolean visibility (`true` = visible, `false` = overflowed). */
  readonly itemVisibility = this.itemVisibilityState.asReadonly();

  /** Map of group ID to `'visible' | 'hidden' | 'overflow'`. */
  readonly groupVisibility = this.groupVisibilityState.asReadonly();

  /** Number of currently overflowed (hidden) items. */
  readonly overflowCount = computed(() => {
    const map = this.itemVisibilityState();
    let count = 0;
    for (const visible of Object.values(map)) {
      if (!visible) {
        count++;
      }
    }
    return count;
  });

  /** Whether at least one item is currently overflowed. */
  readonly hasOverflow = computed(() => this.overflowCount() > 0);

  constructor() {
    effect(() => {
      this.overflowAxis();
      this.overflowDirection();
      this.padding();
      this.minimumVisible();
      this.scheduleUpdate();
    });

    if (isPlatformBrowser(this.platformId)) {
      afterNextRender(() => {
        if (this.destroyed) {
          return;
        }
        this.update();
        if (typeof ResizeObserver !== 'undefined') {
          this.resizeObserver = new ResizeObserver(() => {
            this.update();
          });
          this.resizeObserver.observe(this.hostElement);
        }
      });
    }

    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.resizeObserver?.disconnect();
      this.resizeObserver = null;
    });
  }

  /** Returns whether the item with the given ID is currently visible. */
  isItemVisible(id: string): boolean {
    const map = this.itemVisibilityState();
    return map[id] ?? true;
  }

  /** Returns the visibility state (`'visible' | 'hidden' | 'overflow'`) for a group. */
  isGroupVisible(groupId: string): FuiOverflowGroupState {
    const map = this.groupVisibilityState();
    return map[groupId] ?? 'visible';
  }

  /** @internal */
  registerItem(entry: FuiOverflowItemEntry): void {
    this.items.set(entry.id, entry);
    this.scheduleUpdate();
  }

  /** @internal */
  unregisterItem(id: string): void {
    this.items.delete(id);
    this.itemSizes.delete(id);
    this.scheduleUpdate();
  }

  /** @internal */
  registerDivider(entry: FuiOverflowDividerEntry): void {
    this.dividers.set(entry.element, entry);
    this.scheduleUpdate();
  }

  /** @internal */
  unregisterDivider(element: HTMLElement): void {
    this.dividers.delete(element);
    this.dividerSizes.delete(element);
    this.scheduleUpdate();
  }

  /** @internal */
  registerOverflowMenu(element: HTMLElement): void {
    this.overflowMenuElement = element;
    this.scheduleUpdate();
  }

  /** @internal */
  unregisterOverflowMenu(element: HTMLElement): void {
    if (this.overflowMenuElement === element) {
      this.overflowMenuElement = null;
      this.overflowMenuSize = 0;
      this.scheduleUpdate();
    }
  }

  /** Synchronously recalculates item and group overflow visibility from current DOM dimensions. */
  update(): void {
    if (!isPlatformBrowser(this.platformId) || this.destroyed) {
      return;
    }

    const entries = this.getItemsInDomOrder();
    if (entries.length === 0) {
      this.itemVisibilityState.set({});
      this.groupVisibilityState.set({});
      return;
    }

    const axis = this.overflowAxis();
    const containerSize = this.measureSize(this.hostElement, axis);

    // Measure visible elements and cache their sizes for when they are hidden
    for (const entry of entries) {
      const measured = this.measureOuterSize(entry.element, axis);
      if (measured > 0) {
        this.itemSizes.set(entry.id, measured);
      }
    }
    for (const divider of this.dividers.values()) {
      const measured = this.measureOuterSize(divider.element, axis);
      if (measured > 0) {
        this.dividerSizes.set(divider.element, measured);
      }
    }
    if (this.overflowMenuElement) {
      const measured = this.measureOuterSize(this.overflowMenuElement, axis);
      if (measured > 0) {
        this.overflowMenuSize = measured;
      }
    }

    // If container has no measured size yet (e.g. unlaid-out test without mocked dimensions), keep all visible
    if (containerSize <= 0) {
      const allVisible: Record<string, boolean> = {};
      for (const entry of entries) {
        allVisible[entry.id] = true;
        this.applyElementVisibility(entry.element, true);
      }
      for (const divider of this.dividers.values()) {
        this.applyElementVisibility(divider.element, true);
      }
      this.commitStates(allVisible, entries);
      return;
    }

    const available = Math.max(0, containerSize - this.padding());
    const minVisible = Math.max(0, this.minimumVisible());
    const visibility: Record<string, boolean> = {};
    for (const entry of entries) {
      visibility[entry.id] = true;
    }

    const totalDividerSize = () => {
      let sum = 0;
      for (const divider of this.dividers.values()) {
        const groupHasVisible = entries.some(
          (item) => item.groupId === divider.groupId && visibility[item.id],
        );
        if (groupHasVisible) {
          sum += this.dividerSizes.get(divider.element) ?? 0;
        }
      }
      return sum;
    };

    const totalVisibleSize = () => {
      let sum = 0;
      let overflowed = false;
      for (const entry of entries) {
        if (visibility[entry.id]) {
          sum += this.itemSizes.get(entry.id) ?? 0;
        } else {
          overflowed = true;
        }
      }
      sum += totalDividerSize();
      if (overflowed && this.overflowMenuElement) {
        sum += this.overflowMenuSize;
      }
      return sum;
    };

    // Build overflow candidate order: exclude pinned items, sort by lowest priority first,
    // tie-break by overflowDirection ('end' overflows from right/bottom first, 'start' from left/top first)
    const direction = this.overflowDirection();
    const candidates = entries
      .map((entry, domIndex) => ({ entry, domIndex }))
      .filter(({ entry }) => !entry.pinned)
      .sort((a, b) => {
        if (a.entry.priority !== b.entry.priority) {
          return a.entry.priority - b.entry.priority;
        }
        return direction === 'end' ? b.domIndex - a.domIndex : a.domIndex - b.domIndex;
      });

    let visibleCount = entries.length;
    for (const { entry } of candidates) {
      if (totalVisibleSize() <= available || visibleCount <= minVisible) {
        break;
      }
      visibility[entry.id] = false;
      visibleCount--;
    }

    // Apply DOM visibility attributes
    for (const entry of entries) {
      this.applyElementVisibility(entry.element, visibility[entry.id]);
    }

    this.commitStates(visibility, entries);
  }

  private commitStates(
    visibility: Readonly<Record<string, boolean>>,
    entries: readonly FuiOverflowItemEntry[],
  ): void {
    const groups: Record<string, FuiOverflowGroupState> = {};
    const groupTotals = new Map<string, { visible: number; total: number }>();

    for (const entry of entries) {
      if (!entry.groupId) {
        continue;
      }
      const stat = groupTotals.get(entry.groupId) ?? { visible: 0, total: 0 };
      stat.total++;
      if (visibility[entry.id]) {
        stat.visible++;
      }
      groupTotals.set(entry.groupId, stat);
    }

    for (const [groupId, stat] of groupTotals.entries()) {
      if (stat.visible === stat.total) {
        groups[groupId] = 'visible';
      } else if (stat.visible === 0) {
        groups[groupId] = 'hidden';
      } else {
        groups[groupId] = 'overflow';
      }
    }

    for (const divider of this.dividers.values()) {
      const state = groups[divider.groupId] ?? 'visible';
      this.applyElementVisibility(divider.element, state !== 'hidden');
    }

    this.itemVisibilityState.set(visibility);
    this.groupVisibilityState.set(groups);
  }

  private scheduleUpdate(): void {
    if (!isPlatformBrowser(this.platformId) || this.scheduled || this.destroyed) {
      return;
    }
    this.scheduled = true;
    queueMicrotask(() => {
      this.scheduled = false;
      if (this.destroyed) {
        return;
      }
      this.update();
    });
  }

  private getItemsInDomOrder(): FuiOverflowItemEntry[] {
    const list = Array.from(this.items.values());
    list.sort((a, b) => {
      if (a.element === b.element) {
        return 0;
      }
      const pos = a.element.compareDocumentPosition(b.element);
      return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
    return list;
  }

  private measureSize(element: HTMLElement, axis: FuiOverflowAxis): number {
    return axis === 'horizontal' ? element.clientWidth : element.clientHeight;
  }

  private measureOuterSize(element: HTMLElement, axis: FuiOverflowAxis): number {
    return axis === 'horizontal' ? element.offsetWidth : element.offsetHeight;
  }

  private applyElementVisibility(element: HTMLElement, visible: boolean): void {
    if (visible) {
      element.removeAttribute('data-overflowing');
      element.style.removeProperty('display');
    } else {
      element.setAttribute('data-overflowing', '');
      element.style.setProperty('display', 'none', 'important');
    }
  }
}
