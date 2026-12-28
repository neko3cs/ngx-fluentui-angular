import {
  DestroyRef,
  Directive,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { FUI_OVERFLOW_CONTEXT } from './overflow-context';

/**
 * Fluent 2 OverflowItem directive following `@fluentui/react-overflow` v9.
 *
 * Marks a child element inside `[fuiOverflow]` as a managed overflow item with
 * optional `priority`, `pinned`, and `groupId`.
 */
@Directive({
  selector: '[fuiOverflowItem]',
  host: {
    'data-overflow-item': '',
  },
})
export class FuiOverflowItem {
  private readonly overflow = inject(FUI_OVERFLOW_CONTEXT);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  /** Unique identifier for this overflow item. */
  readonly id = input.required<string>({ alias: 'fuiOverflowItem' });

  /** Higher priority items remain visible longer when space is constrained. Defaults to `0`. */
  readonly priority = input(0, { transform: numberAttribute });

  /** Prevents this item from ever overflowing. */
  readonly pinned = input(false, { transform: booleanAttribute });

  /** Optional group identifier shared with related items and `[fuiOverflowDivider]`. */
  readonly groupId = input<string | undefined>(undefined);

  constructor() {
    let registeredId: string | null = null;
    afterRenderEffect(() => {
      const currentId = this.id();
      if (registeredId && registeredId !== currentId) {
        this.overflow.unregisterItem(registeredId);
      }
      this.overflow.registerItem({
        id: currentId,
        element: this.element,
        priority: this.priority(),
        pinned: this.pinned(),
        groupId: this.groupId(),
      });
      registeredId = currentId;
    });

    this.destroyRef.onDestroy(() => {
      if (registeredId) {
        this.overflow.unregisterItem(registeredId);
      }
    });
  }
}

/**
 * Fluent 2 OverflowDivider directive following `@fluentui/react-overflow` v9.
 *
 * Automatically hides when all items in its `groupId` have overflowed.
 */
@Directive({
  selector: '[fuiOverflowDivider]',
  host: {
    'data-overflow-divider': '',
  },
})
export class FuiOverflowDivider {
  private readonly overflow = inject(FUI_OVERFLOW_CONTEXT);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  /** Group identifier whose visibility controls this divider. */
  readonly groupId = input.required<string>({ alias: 'fuiOverflowDivider' });

  constructor() {
    afterRenderEffect(() => {
      this.overflow.registerDivider({
        element: this.element,
        groupId: this.groupId(),
      });
    });

    this.destroyRef.onDestroy(() => {
      this.overflow.unregisterDivider(this.element);
    });
  }
}

/**
 * Fluent 2 OverflowMenu directive (Angular equivalent of `useOverflowMenu`).
 *
 * Apply to the overflow menu trigger button inside `[fuiOverflow]` so its width is
 * reserved during overflow measurement and it automatically hides when `overflowCount() === 0`.
 */
@Directive({
  selector: '[fuiOverflowMenu]',
  exportAs: 'fuiOverflowMenu',
  host: {
    'data-overflow-menu': '',
    '[hidden]': '!isOverflowing()',
  },
})
export class FuiOverflowMenu {
  private readonly overflow = inject(FUI_OVERFLOW_CONTEXT);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  /** Number of currently hidden items. */
  readonly overflowCount = this.overflow.overflowCount;

  /** Whether any items are currently overflowed. */
  readonly isOverflowing = this.overflow.hasOverflow;

  constructor() {
    this.overflow.registerOverflowMenu(this.element);
    this.destroyRef.onDestroy(() => {
      this.overflow.unregisterOverflowMenu(this.element);
    });
  }
}
