import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { describe, expect, it } from 'vitest';
import { FuiList } from './list';
import type {
  FuiListItemActionData,
  FuiListNavigationMode,
  FuiListSelectionItemId,
  FuiListSelectionMode,
} from './list-context';
import { FuiListItem } from './list-item';

@Component({
  imports: [FuiList, FuiListItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul
      fuiList
      [navigationMode]="navigationMode()"
      [selectionMode]="selectionMode()"
      [(selectedItems)]="selectedItems"
      aria-label="Sample list"
    >
      <li fuiListItem value="a" (itemAction)="onAction($event)">
        <span>Alpha</span>
        @if (navigationMode() === 'composite') {
          <button type="button" class="action-btn">Edit A</button>
          <button type="button" class="action-btn-2">Delete A</button>
        }
      </li>
      <li fuiListItem value="b" [disabledSelection]="disableB()" (itemAction)="onAction($event)">
        <span>Beta</span>
      </li>
      <li fuiListItem value="c" (itemAction)="onAction($event)">
        <span>Gamma</span>
      </li>
    </ul>
  `,
})
class ListTestHost {
  readonly navigationMode = signal<FuiListNavigationMode | undefined>(undefined);
  readonly selectionMode = signal<FuiListSelectionMode | undefined>(undefined);
  readonly selectedItems = signal<readonly FuiListSelectionItemId[]>([]);
  readonly disableB = signal(false);
  readonly preventAction = signal(false);
  readonly actions: FuiListSelectionItemId[] = [];

  protected onAction(data: FuiListItemActionData): void {
    this.actions.push(data.value);
    if (this.preventAction()) {
      data.preventDefault();
    }
  }
}

@Component({
  selector: 'test-list-ssr-root',
  imports: [FuiList, FuiListItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fui-list selectionMode="multiselect" [selectedItems]="['one']" aria-label="SSR list">
      <fui-list-item value="one">One</fui-list-item>
      <fui-list-item value="two">Two</fui-list-item>
    </fui-list>
  `,
})
class ListSsrRoot {}

@Component({
  selector: 'test-list-fallback-ssr-root',
  imports: [FuiList, FuiListItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fui-list aria-label="SSR fallback list">
      <fui-list-item>First</fui-list-item>
      <fui-list-item>Second</fui-list-item>
    </fui-list>
  `,
})
class ListFallbackSsrRoot {}

describe('FuiList', () => {
  it('selectionMode と navigationMode に応じて ARIA ロールを切り替えること', () => {
    const fixture = TestBed.createComponent(ListTestHost);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement as HTMLElement;
    const list = hostEl.querySelector('ul[fuiList]') as HTMLElement;
    const items = Array.from(hostEl.querySelectorAll<HTMLElement>('li[fuiListItem]'));

    // Static list: role="list" / role="listitem", no tabindex
    expect(list.getAttribute('role')).toBe('list');
    expect(items[0].getAttribute('role')).toBe('listitem');
    expect(items[0].getAttribute('tabindex')).toBeNull();

    // Selectable list: role="listbox" / role="option", aria-multiselectable
    fixture.componentInstance.selectionMode.set('multiselect');
    fixture.detectChanges();
    expect(list.getAttribute('role')).toBe('listbox');
    expect(list.getAttribute('aria-multiselectable')).toBe('true');
    expect(items[0].getAttribute('role')).toBe('option');
    expect(items[0].getAttribute('tabindex')).toBe('0');
    expect(items[1].getAttribute('tabindex')).toBe('-1');

    // Composite navigation: role="grid" / role="row"
    fixture.componentInstance.navigationMode.set('composite');
    fixture.detectChanges();
    expect(list.getAttribute('role')).toBe('grid');
    expect(items[0].getAttribute('role')).toBe('row');
  });

  it('複数選択・単一選択・disabledSelection・action の preventDefault に対応すること', () => {
    const fixture = TestBed.createComponent(ListTestHost);
    fixture.componentInstance.selectionMode.set('multiselect');
    fixture.componentInstance.disableB.set(true);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement as HTMLElement;
    const items = Array.from(hostEl.querySelectorAll<HTMLElement>('li[fuiListItem]'));

    // Click 'a' -> fires itemAction and selects 'a'
    items[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.actions).toEqual(['a']);
    expect(fixture.componentInstance.selectedItems()).toEqual(['a']);
    expect(items[0].getAttribute('aria-selected')).toBe('true');

    // Click disabled 'b' -> fires itemAction but does not select
    items[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedItems()).toEqual(['a']);
    expect(items[1].getAttribute('aria-disabled')).toBe('true');

    // Prevent default in itemAction skips selection toggle on click
    fixture.componentInstance.preventAction.set(true);
    items[2].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedItems()).toEqual(['a']);

    // Space key still toggles selection directly
    items[2].dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedItems()).toEqual(['a', 'c']);

    // Single selection mode: clicking already-selected 'a' deselects it, then selecting 'c' and 'a' replaces selection
    fixture.componentInstance.preventAction.set(false);
    fixture.componentInstance.selectionMode.set('single');
    fixture.detectChanges();
    items[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedItems()).toEqual([]);

    items[2].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedItems()).toEqual(['c']);

    items[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedItems()).toEqual(['a']);
  });

  it('items モードおよび composite モードでキーボードナビゲーションが動作すること', () => {
    const fixture = TestBed.createComponent(ListTestHost);
    fixture.componentInstance.navigationMode.set('composite');
    fixture.detectChanges();

    const hostEl = fixture.nativeElement as HTMLElement;
    const items = Array.from(hostEl.querySelectorAll<HTMLElement>('li[fuiListItem]'));
    const btn1 = items[0].querySelector('.action-btn') as HTMLButtonElement;
    const btn2 = items[0].querySelector('.action-btn-2') as HTMLButtonElement;

    items[0].focus();
    fixture.detectChanges();

    // ArrowDown moves to item 1
    items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(items[1]);

    // End moves to last item
    items[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(items[2]);

    // Home moves back to first item
    items[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(items[0]);

    // ArrowRight enters first inner button in composite mode
    items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(btn1);

    // ArrowRight again moves to second inner button
    btn1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(btn2);

    // ArrowLeft moves back to first button, then back to row
    btn2.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(btn1);

    btn1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(items[0]);
  });

  it('SSR 環境で正常にレンダリングすること', async () => {
    const html = await renderApplication(
      (context) =>
        bootstrapApplication(ListSsrRoot, { providers: [provideServerRendering()] }, context),
      {
        document:
          '<!doctype html><html><body><test-list-ssr-root></test-list-ssr-root></body></html>',
      },
    );

    expect(html).toContain('role="listbox"');
    expect(html).toContain('role="option"');
    expect(html).toContain('aria-selected="true"');
    expect(html).toContain('One');
    expect(html).toContain('Two');
  });

  it('SSR リクエスト間で value 未指定時のフォールバック ID が決定的に一致すること', async () => {
    const render = () =>
      renderApplication(
        (context) =>
          bootstrapApplication(
            ListFallbackSsrRoot,
            { providers: [provideServerRendering()] },
            context,
          ),
        {
          document:
            '<!doctype html><html><body><test-list-fallback-ssr-root></test-list-fallback-ssr-root></body></html>',
        },
      );

    const firstHtml = await render();
    const secondHtml = await render();

    expect(firstHtml).toContain('data-fui-list-item-value="fui-list-item-1"');
    expect(firstHtml).toContain('data-fui-list-item-value="fui-list-item-2"');
    expect(secondHtml).toContain('data-fui-list-item-value="fui-list-item-1"');
    expect(secondHtml).toContain('data-fui-list-item-value="fui-list-item-2"');
  });
});
