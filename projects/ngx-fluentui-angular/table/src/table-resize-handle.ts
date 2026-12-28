import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  inject,
  input,
  numberAttribute,
  output,
} from '@angular/core';
import { FUI_DATA_GRID_CONTEXT } from './table-context';

const KEYBOARD_RESIZE_STEP_PX = 10;

/**
 * Fluent 2 TableResizeHandle following `@fluentui/react-table` v9.
 *
 * Supports pointer drag and ArrowLeft/ArrowRight keyboard column resizing.
 */
@Component({
  selector: 'fui-table-resize-handle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table-resize-handle.html',
  host: {
    class: 'fui-table-resize-handle',
    role: 'separator',
    'aria-orientation': 'vertical',
    tabindex: '0',
    '[attr.aria-label]': "ariaLabel() ?? 'Resize column'",
    '(pointerdown)': 'onPointerDown($event)',
    '(keydown)': 'onKeyDown($event)',
    '(click)': '$event.stopPropagation()',
  },
})
export class FuiTableResizeHandle {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly grid = inject(FUI_DATA_GRID_CONTEXT, { optional: true });
  private readonly destroyRef = inject(DestroyRef);

  /** Column ID to resize when used inside a `FuiDataGrid`. */
  readonly columnId = input<string | undefined>(undefined);

  /** Minimum column width in pixels. Defaults to `60`. */
  readonly minWidth = input(60, { transform: numberAttribute });

  /** Accessible label for the resize handle. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  /** Emits the updated width in pixels during pointer drag or keyboard resize. */
  readonly resizeChange = output<number>();

  private activePointerId: number | null = null;
  private startX = 0;
  private startWidth = 0;
  private removeDragListeners: (() => void) | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.stopDragging());
  }

  /** @internal */
  protected onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.stopDragging();

    const cell = this.hostElement.parentElement;
    this.activePointerId = event.pointerId;
    this.startX = event.clientX;
    this.startWidth = cell?.getBoundingClientRect().width || this.getCurrentWidth();
    try {
      this.hostElement.setPointerCapture?.(event.pointerId);
    } catch {
      // Synthetic events or environments without active pointer state may reject capture.
    }

    const onPointerMove = (moveEvent: PointerEvent) => this.handlePointerMove(moveEvent);
    const onPointerEnd = (endEvent: PointerEvent) => this.handlePointerEnd(endEvent);
    this.hostElement.addEventListener('pointermove', onPointerMove);
    this.hostElement.addEventListener('pointerup', onPointerEnd);
    this.hostElement.addEventListener('pointercancel', onPointerEnd);
    this.removeDragListeners = () => {
      this.hostElement.removeEventListener('pointermove', onPointerMove);
      this.hostElement.removeEventListener('pointerup', onPointerEnd);
      this.hostElement.removeEventListener('pointercancel', onPointerEnd);
    };
  }

  private handlePointerMove(event: PointerEvent): void {
    if (this.activePointerId !== event.pointerId) {
      return;
    }
    const nextWidth = Math.max(
      this.resolveMinWidth(),
      Math.round(this.startWidth + (event.clientX - this.startX)),
    );
    this.applyWidth(nextWidth);
  }

  private handlePointerEnd(event: PointerEvent): void {
    if (this.activePointerId !== event.pointerId) {
      return;
    }
    this.stopDragging();
  }

  private stopDragging(): void {
    this.removeDragListeners?.();
    this.removeDragListeners = null;
    if (this.activePointerId !== null) {
      const pointerId = this.activePointerId;
      this.activePointerId = null;
      try {
        this.hostElement.releasePointerCapture?.(pointerId);
      } catch {
        // Capture may already have been released by the browser.
      }
    }
  }

  /** @internal */
  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    const delta = event.key === 'ArrowRight' ? KEYBOARD_RESIZE_STEP_PX : -KEYBOARD_RESIZE_STEP_PX;
    const nextWidth = Math.max(this.resolveMinWidth(), this.getCurrentWidth() + delta);
    this.applyWidth(nextWidth);
  }

  private resolveMinWidth(): number {
    const id = this.columnId();
    if (id && this.grid) {
      return this.grid.getColumnMinWidth(id);
    }
    return this.minWidth();
  }

  private getCurrentWidth(): number {
    const id = this.columnId();
    if (id && this.grid) {
      const stored = this.grid.columnWidths()[id];
      if (stored !== undefined) {
        return stored;
      }
    }
    const cell = this.hostElement.parentElement;
    return Math.round(cell?.getBoundingClientRect().width || cell?.offsetWidth || 150);
  }

  private applyWidth(width: number): void {
    const id = this.columnId();
    if (id && this.grid) {
      this.grid.setColumnWidth(id, width);
    }
    this.resizeChange.emit(width);
  }
}
