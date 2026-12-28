import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { describe, expect, it, vi } from 'vitest';
import {
  FuiDataGrid,
  FuiDataGridBody,
  FuiDataGridCell,
  FuiDataGridHeader,
  FuiDataGridHeaderCell,
  FuiDataGridRow,
  FuiDataGridSelectionCell,
  FuiTable,
  FuiTableBody,
  FuiTableCell,
  FuiTableCellActions,
  FuiTableCellLayout,
  type FuiTableColumnDefinition,
  type FuiTableColumnResizeEvent,
  FuiTableHeader,
  FuiTableHeaderCell,
  FuiTableRow,
  type FuiTableSelectionAppearance,
  type FuiTableSelectionMode,
  type FuiTableSize,
  type FuiTableSortState,
} from '../public-api';

interface SampleItem {
  readonly id: string;
  readonly name: string;
  readonly score: number;
}

const SAMPLE_ITEMS: readonly SampleItem[] = [
  { id: 'r1', name: 'Charlie', score: 20 },
  { id: 'r2', name: 'Alice', score: 30 },
  { id: 'r3', name: 'Bob', score: 10 },
];

const SAMPLE_COLUMNS: readonly FuiTableColumnDefinition<SampleItem>[] = [
  {
    columnId: 'name',
    compare: (a, b) => a.name.localeCompare(b.name),
    defaultWidth: 160,
    minWidth: 100,
    maxWidth: 220,
  },
  {
    columnId: 'score',
    compare: (a, b) => a.score - b.score,
    defaultWidth: 120,
    minWidth: 80,
  },
];

@Component({
  imports: [
    FuiTable,
    FuiTableHeader,
    FuiTableHeaderCell,
    FuiTableBody,
    FuiTableRow,
    FuiTableCell,
    FuiTableCellLayout,
    FuiTableCellActions,
  ],
  template: `
    <table fuiTable [size]="size()" sortable>
      <thead fuiTableHeader>
        <tr fuiTableRow>
          <th fuiTableHeaderCell sortDirection="ascending">Name</th>
          <th fuiTableHeaderCell>Role</th>
        </tr>
      </thead>
      <tbody fuiTableBody>
        <tr fuiTableRow appearance="brand">
          <td fuiTableCell>
            <fui-table-cell-layout appearance="primary" truncate>
              <span fuiTableCellMedia>★</span>
              Alice
              <span fuiTableCellDescription>Engineer</span>
            </fui-table-cell-layout>
            <fui-table-cell-actions>
              <button type="button">Edit</button>
            </fui-table-cell-actions>
          </td>
          <td fuiTableCell>Lead</td>
        </tr>
      </tbody>
    </table>
  `,
})
class BasicTableHost {
  readonly size = signal<FuiTableSize>('medium');
}

@Component({
  imports: [
    FuiDataGrid,
    FuiDataGridHeader,
    FuiDataGridHeaderCell,
    FuiDataGridBody,
    FuiDataGridRow,
    FuiDataGridCell,
    FuiDataGridSelectionCell,
  ],
  template: `
    <fui-data-grid
      #grid="fuiDataGrid"
      [items]="items"
      [columns]="columns"
      [getRowId]="getRowId"
      sortable
      [(sortState)]="sortState"
      [selectionMode]="selectionMode()"
      [selectionAppearance]="selectionAppearance()"
      [(selectedItems)]="selectedItems"
      [resizableColumns]="resizable()"
      (columnResize)="resizeEvents.push($event)"
    >
      <fui-data-grid-header>
        <fui-data-grid-row>
          @if (selectionMode()) {
            <fui-data-grid-selection-cell />
          }
          <fui-data-grid-header-cell columnId="name">Name</fui-data-grid-header-cell>
          <fui-data-grid-header-cell columnId="score">Score</fui-data-grid-header-cell>
        </fui-data-grid-row>
      </fui-data-grid-header>
      <fui-data-grid-body>
        @for (item of grid.sortedItems(); track item.id) {
          <fui-data-grid-row [rowId]="item.id">
            @if (selectionMode()) {
              <fui-data-grid-selection-cell />
            }
            <fui-data-grid-cell columnId="name">{{ item.name }}</fui-data-grid-cell>
            <fui-data-grid-cell columnId="score">{{ item.score }}</fui-data-grid-cell>
          </fui-data-grid-row>
        }
      </fui-data-grid-body>
    </fui-data-grid>
  `,
})
class DataGridHost {
  readonly items = SAMPLE_ITEMS;
  readonly columns = SAMPLE_COLUMNS;
  readonly getRowId = (item: SampleItem) => item.id;
  readonly sortState = signal<FuiTableSortState>({
    sortColumn: undefined,
    sortDirection: 'ascending',
  });
  readonly selectionMode = signal<FuiTableSelectionMode | undefined>('multiselect');
  readonly selectionAppearance = signal<FuiTableSelectionAppearance>('brand');
  readonly selectedItems = signal<readonly string[]>([]);
  readonly resizable = signal(true);
  readonly resizeEvents: FuiTableColumnResizeEvent[] = [];
}

@Component({
  selector: 'app-ssr-table',
  imports: [
    FuiDataGrid,
    FuiDataGridHeader,
    FuiDataGridHeaderCell,
    FuiDataGridBody,
    FuiDataGridRow,
    FuiDataGridCell,
  ],
  template: `
    <fui-data-grid #grid="fuiDataGrid" [items]="items" [columns]="columns" sortable>
      <fui-data-grid-header>
        <fui-data-grid-row>
          <fui-data-grid-header-cell columnId="name">Name</fui-data-grid-header-cell>
        </fui-data-grid-row>
      </fui-data-grid-header>
      <fui-data-grid-body>
        @for (item of grid.sortedItems(); track item.id) {
          <fui-data-grid-row [rowId]="item.id">
            <fui-data-grid-cell columnId="name">{{ item.name }}</fui-data-grid-cell>
          </fui-data-grid-row>
        }
      </fui-data-grid-body>
    </fui-data-grid>
  `,
})
class SsrTableApp {
  readonly items = SAMPLE_ITEMS;
  readonly columns = SAMPLE_COLUMNS;
}

function pointerEvent(type: string, init: PointerEventInit = {}): PointerEvent {
  if (typeof PointerEvent !== 'undefined') {
    return new PointerEvent(type, { bubbles: true, cancelable: true, ...init });
  }
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, ...init }) as PointerEvent;
  Object.defineProperty(event, 'pointerId', { value: init.pointerId ?? 0 });
  return event;
}

describe('FuiTable & FuiDataGrid', () => {
  it('FuiTable に size・appearance・aria-sort・セルレイアウトが反映されてレンダリングされる', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(BasicTableHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    const headers = Array.from(root.querySelectorAll<HTMLElement>('th'));
    expect(headers[0].getAttribute('aria-sort')).toBe('ascending');
    expect(headers[1].getAttribute('aria-sort')).toBe('none');
    expect(root.querySelector('.fui-table-row--brand')).not.toBeNull();
    expect(root.querySelector('.fui-table-cell-layout--primary')).not.toBeNull();

    fixture.componentInstance.size.set('extra-small');
    fixture.detectChanges();
    expect(root.querySelector('table')?.classList.contains('fui-table--extra-small')).toBe(true);
  });

  it('制御ソート時に aria-sort が更新され、DataGrid の行が並び替えられる', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(DataGridHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    const headerCells = Array.from(root.querySelectorAll<HTMLElement>('fui-data-grid-header-cell'));
    const getNames = () =>
      Array.from(root.querySelectorAll<HTMLElement>('fui-data-grid-body fui-data-grid-row')).map(
        (row) => row.querySelectorAll('fui-data-grid-cell')[0]?.textContent?.trim(),
      );

    expect(getNames()).toEqual(['Charlie', 'Alice', 'Bob']);
    expect(headerCells[0].getAttribute('aria-sort')).toBe('none');

    // Click Name header -> ascending (Alice, Bob, Charlie)
    headerCells[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.sortState()).toEqual({
      sortColumn: 'name',
      sortDirection: 'ascending',
    });
    expect(headerCells[0].getAttribute('aria-sort')).toBe('ascending');
    expect(getNames()).toEqual(['Alice', 'Bob', 'Charlie']);

    // Click Name header again -> descending (Charlie, Bob, Alice)
    headerCells[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.sortState()).toEqual({
      sortColumn: 'name',
      sortDirection: 'descending',
    });
    expect(headerCells[0].getAttribute('aria-sort')).toBe('descending');
    expect(getNames()).toEqual(['Charlie', 'Bob', 'Alice']);
  });

  it('複数選択時のヘッダーチェックボックスの indeterminate 状態と単一選択モードが動作する', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(DataGridHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;

    const gridEl = root.querySelector('fui-data-grid')!;
    expect(gridEl.getAttribute('aria-multiselectable')).toBe('true');

    const bodyRows = () =>
      Array.from(root.querySelectorAll<HTMLElement>('fui-data-grid-body fui-data-grid-row'));
    const headerCheckbox = () =>
      root.querySelector<HTMLButtonElement>(
        'fui-data-grid-header .fui-table-selection-cell__control',
      )!;

    // Click first row -> selected, header becomes 'mixed'
    bodyRows()[0].click();
    fixture.detectChanges();
    expect(host.selectedItems()).toEqual(['r1']);
    expect(bodyRows()[0].getAttribute('aria-selected')).toBe('true');
    expect(headerCheckbox().getAttribute('aria-checked')).toBe('mixed');

    // Click select-all -> selects all 3 rows
    headerCheckbox().click();
    fixture.detectChanges();
    expect(host.selectedItems()).toEqual(['r1', 'r2', 'r3']);
    expect(headerCheckbox().getAttribute('aria-checked')).toBe('true');

    // Click select-all again -> clears all
    headerCheckbox().click();
    fixture.detectChanges();
    expect(host.selectedItems()).toEqual([]);

    // Switch to single selection mode
    host.selectionMode.set('single');
    fixture.detectChanges();
    bodyRows()[0].click();
    fixture.detectChanges();
    expect(host.selectedItems()).toEqual(['r1']);
    bodyRows()[1].click();
    fixture.detectChanges();
    expect(host.selectedItems()).toEqual(['r2']);
  });

  it('キーボード操作で 2 次元セル移動と列幅リサイズができる', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(DataGridHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    const headerCells = Array.from(
      root.querySelectorAll<HTMLElement>('fui-data-grid-header [role="columnheader"]'),
    );
    const firstBodyCells = Array.from(
      root.querySelectorAll<HTMLElement>(
        'fui-data-grid-body fui-data-grid-row:first-child [role="gridcell"]',
      ),
    );

    // Focus [0, 0] -> ArrowRight -> [0, 1] -> ArrowDown -> [1, 1] -> Home -> [1, 0]
    headerCells[0].focus();
    headerCells[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(document.activeElement).toBe(headerCells[1]);

    headerCells[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(firstBodyCells[1]);

    firstBodyCells[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).toBe(firstBodyCells[0]);

    // Resize "name" column via keyboard ArrowRight (+10px from defaultWidth 160 -> 170px)
    const nameHeader = root.querySelector<HTMLElement>('fui-data-grid-header-cell')!;
    const resizeHandle = nameHeader.querySelector<HTMLElement>('fui-table-resize-handle')!;
    expect(nameHeader.style.width).toBe('160px');

    resizeHandle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(nameHeader.style.width).toBe('170px');
  });

  it('ポインタードラッグで列幅をリサイズし、ドラッグ終了時および破棄時にネイティブリスナーを解除する', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(DataGridHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    const nameHeader = root.querySelector<HTMLElement>('fui-data-grid-header-cell')!;
    const resizeHandle = nameHeader.querySelector<HTMLElement>('fui-table-resize-handle')!;
    const addSpy = vi.spyOn(resizeHandle, 'addEventListener');
    const removeSpy = vi.spyOn(resizeHandle, 'removeEventListener');

    // Non-dragging pointermove should not change width or attach listeners
    resizeHandle.dispatchEvent(pointerEvent('pointermove', { pointerId: 1, clientX: 220 }));
    fixture.detectChanges();
    expect(nameHeader.style.width).toBe('160px');
    expect(addSpy).not.toHaveBeenCalled();

    // Start drag with pointerdown -> registers native pointermove/pointerup/pointercancel
    resizeHandle.dispatchEvent(
      pointerEvent('pointerdown', { button: 0, pointerId: 1, clientX: 160 }),
    );
    expect(addSpy).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(addSpy).toHaveBeenCalledWith('pointerup', expect.any(Function));
    expect(addSpy).toHaveBeenCalledWith('pointercancel', expect.any(Function));

    // Move with matching pointerId resizes column (160 + 40 = 200)
    resizeHandle.dispatchEvent(pointerEvent('pointermove', { pointerId: 1, clientX: 200 }));
    fixture.detectChanges();
    expect(nameHeader.style.width).toBe('200px');

    // Move with different pointerId is ignored
    resizeHandle.dispatchEvent(pointerEvent('pointermove', { pointerId: 2, clientX: 260 }));
    fixture.detectChanges();
    expect(nameHeader.style.width).toBe('200px');

    // End drag with pointerup -> removes all drag listeners
    resizeHandle.dispatchEvent(pointerEvent('pointerup', { pointerId: 1, clientX: 200 }));
    expect(removeSpy).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointerup', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointercancel', expect.any(Function));

    // Subsequent pointermove does not resize
    resizeHandle.dispatchEvent(pointerEvent('pointermove', { pointerId: 1, clientX: 280 }));
    fixture.detectChanges();
    expect(nameHeader.style.width).toBe('200px');

    // pointercancel also removes listeners
    removeSpy.mockClear();
    resizeHandle.dispatchEvent(
      pointerEvent('pointerdown', { button: 0, pointerId: 3, clientX: 200 }),
    );
    resizeHandle.dispatchEvent(pointerEvent('pointercancel', { pointerId: 3, clientX: 210 }));
    expect(removeSpy).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointerup', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointercancel', expect.any(Function));

    // Destroying mid-drag removes listeners via DestroyRef
    removeSpy.mockClear();
    resizeHandle.dispatchEvent(
      pointerEvent('pointerdown', { button: 0, pointerId: 4, clientX: 200 }),
    );
    fixture.destroy();
    expect(removeSpy).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointerup', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointercancel', expect.any(Function));
  });

  it('selectionAppearance="neutral"・列幅 maxWidth クランプ・columnResize 出力が動作する', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(DataGridHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;

    const firstBodyRow = root.querySelector<HTMLElement>('fui-data-grid-body fui-data-grid-row')!;
    host.selectionAppearance.set('neutral');
    firstBodyRow.click();
    fixture.detectChanges();
    expect(firstBodyRow.classList.contains('fui-data-grid-row--neutral')).toBe(true);
    expect(firstBodyRow.classList.contains('fui-data-grid-row--brand')).toBe(false);

    // Resize beyond maxWidth (220) clamps to 220 and emits columnResize
    const nameHeader = root.querySelector<HTMLElement>('fui-data-grid-header-cell')!;
    const resizeHandle = nameHeader.querySelector<HTMLElement>('fui-table-resize-handle')!;
    resizeHandle.dispatchEvent(
      pointerEvent('pointerdown', { button: 0, pointerId: 10, clientX: 160 }),
    );
    resizeHandle.dispatchEvent(pointerEvent('pointermove', { pointerId: 10, clientX: 400 }));
    resizeHandle.dispatchEvent(pointerEvent('pointerup', { pointerId: 10, clientX: 400 }));
    fixture.detectChanges();

    expect(nameHeader.style.width).toBe('220px');
    expect(host.resizeEvents.at(-1)).toEqual({ columnId: 'name', width: 220 });
  });

  it('SSR 環境でエラーなくレンダリングされる', async () => {
    const html = await renderApplication(
      (context) =>
        bootstrapApplication(
          SsrTableApp,
          { providers: [provideZonelessChangeDetection(), provideServerRendering()] },
          context,
        ),
      { document: '<app-ssr-table></app-ssr-table>' },
    );

    expect(html).toContain('role="grid"');
    expect(html).toContain('Charlie');
    expect(html).toContain('Alice');
  });
});
