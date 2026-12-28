import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { describe, expect, it } from 'vitest';
import { createFuiHeadlessFlatTree } from './headless-flat-tree';
import { FuiFlatTree } from './flat-tree';
import { FuiTree } from './tree';
import type {
  FuiTreeAppearance,
  FuiTreeNavigationMode,
  FuiTreeOpenChangeData,
  FuiTreeSelectionMode,
  FuiTreeSize,
} from './tree-context';
import { FuiFlatTreeItem, FuiTreeItem } from './tree-item';
import { FuiTreeItemLayout } from './tree-item-layout';
import { FuiTreeItemPersonaLayout } from './tree-item-persona-layout';

@Component({
  imports: [FuiTree, FuiTreeItem, FuiTreeItemLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fui-tree
      [appearance]="appearance()"
      [size]="size()"
      [selectionMode]="selectionMode()"
      [navigationMode]="navigationMode()"
      [(openItems)]="openItems"
      (openChange)="openEvents.push($event)"
      aria-label="Project files"
    >
      <fui-tree-item itemType="branch" value="src" (openChange)="srcItemOpenEvents.push($event)">
        <fui-tree-item-layout>src</fui-tree-item-layout>
        <fui-tree>
          <fui-tree-item itemType="leaf" value="app">
            <fui-tree-item-layout>app.ts</fui-tree-item-layout>
          </fui-tree-item>
          <fui-tree-item itemType="leaf" value="main">
            <fui-tree-item-layout>main.ts</fui-tree-item-layout>
          </fui-tree-item>
        </fui-tree>
      </fui-tree-item>
      <fui-tree-item itemType="branch" value="docs">
        <fui-tree-item-layout>docs</fui-tree-item-layout>
        <fui-tree>
          <fui-tree-item itemType="leaf" value="readme">
            <fui-tree-item-layout>README.md</fui-tree-item-layout>
          </fui-tree-item>
        </fui-tree>
      </fui-tree-item>
      <fui-tree-item itemType="leaf" value="pkg">
        <fui-tree-item-layout>package.json</fui-tree-item-layout>
      </fui-tree-item>
    </fui-tree>
  `,
})
class NestedTreeHost {
  readonly appearance = signal<FuiTreeAppearance>('subtle');
  readonly size = signal<FuiTreeSize>('medium');
  readonly selectionMode = signal<FuiTreeSelectionMode | undefined>(undefined);
  readonly navigationMode = signal<FuiTreeNavigationMode>('tree');
  readonly openItems = signal<readonly (string | number)[]>([]);
  readonly openEvents: FuiTreeOpenChangeData[] = [];
  readonly srcItemOpenEvents: FuiTreeOpenChangeData[] = [];
}

interface FlatNode {
  readonly value: string;
  readonly parentValue?: string;
  readonly label: string;
}

@Component({
  imports: [FuiFlatTree, FuiFlatTreeItem, FuiTreeItemLayout, FuiTreeItemPersonaLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fui-flat-tree
      selectionMode="multiselect"
      [openItems]="flatTree.openItems()"
      [checkedItems]="flatTree.checkedItems()"
      (openChange)="flatTree.setOpen($event.value, $event.open)"
      (checkedChange)="flatTree.toggleChecked($event.value)"
      aria-label="Flat tree"
    >
      @for (item of flatTree.visibleItems(); track item.value) {
        <fui-flat-tree-item
          [value]="item.value"
          [parentValue]="item.parentValue"
          [itemType]="item.itemType"
          [level]="item.level"
          [setSize]="item.setSize"
          [posInSet]="item.posInSet"
        >
          @if (item.value === 'alice') {
            <fui-tree-item-persona-layout description="Engineering">
              <span fuiTreeItemMedia>AS</span>
              {{ item.data.label }}
            </fui-tree-item-persona-layout>
          } @else {
            <fui-tree-item-layout>{{ item.data.label }}</fui-tree-item-layout>
          }
        </fui-flat-tree-item>
      }
    </fui-flat-tree>
  `,
})
class FlatTreeHost {
  readonly items = signal<readonly FlatNode[]>([
    { value: 'team', label: 'Team' },
    { value: 'alice', parentValue: 'team', label: 'Alice' },
    { value: 'bob', parentValue: 'team', label: 'Bob' },
    { value: 'ops', label: 'Operations' },
  ]);

  readonly flatTree = createFuiHeadlessFlatTree(this.items, {
    defaultOpenItems: ['team'],
    selectionMode: 'multiselect',
  });
}

@Component({
  selector: 'test-tree-ssr-root',
  imports: [FuiTree, FuiTreeItem, FuiTreeItemLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fui-tree [openItems]="['root']" aria-label="SSR tree">
      <fui-tree-item itemType="branch" value="root">
        <fui-tree-item-layout>Root</fui-tree-item-layout>
        <fui-tree>
          <fui-tree-item itemType="leaf" value="child">
            <fui-tree-item-layout>Child</fui-tree-item-layout>
          </fui-tree-item>
        </fui-tree>
      </fui-tree-item>
    </fui-tree>
  `,
})
class TreeSsrRoot {}

@Component({
  selector: 'test-tree-fallback-ssr-root',
  imports: [FuiTree, FuiTreeItem, FuiTreeItemLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fui-tree aria-label="SSR fallback tree">
      <fui-tree-item itemType="leaf">
        <fui-tree-item-layout>First</fui-tree-item-layout>
      </fui-tree-item>
      <fui-tree-item itemType="leaf">
        <fui-tree-item-layout>Second</fui-tree-item-layout>
      </fui-tree-item>
    </fui-tree>
  `,
})
class TreeFallbackSsrRoot {}

describe('FuiTree', () => {
  it('ネストされたツリーに ARIA role・aria-level・aria-setsize・aria-posinset が設定される', () => {
    const fixture = TestBed.createComponent(NestedTreeHost);
    fixture.detectChanges();

    const rootTree = fixture.nativeElement.querySelector('fui-tree') as HTMLElement;
    expect(rootTree.getAttribute('role')).toBe('tree');

    const rootItems = Array.from(rootTree.querySelectorAll<HTMLElement>(':scope > fui-tree-item'));
    expect(rootItems.length).toBe(3);
    expect(rootItems[0].getAttribute('aria-level')).toBe('1');
    expect(rootItems[0].getAttribute('aria-setsize')).toBe('3');
    expect(rootItems[0].getAttribute('aria-posinset')).toBe('1');
    expect(rootItems[0].getAttribute('aria-expanded')).toBe('false');
    expect(rootItems[2].getAttribute('aria-expanded')).toBeNull();
    expect(rootItems[2].getAttribute('aria-posinset')).toBe('3');

    // Expand first branch
    rootItems[0].click();
    fixture.detectChanges();

    expect(rootItems[0].getAttribute('aria-expanded')).toBe('true');
    const subtree = rootItems[0].querySelector('fui-tree') as HTMLElement;
    expect(subtree.getAttribute('role')).toBe('group');
    expect(subtree.hasAttribute('hidden')).toBe(false);

    const children = Array.from(subtree.querySelectorAll<HTMLElement>(':scope > fui-tree-item'));
    expect(children.length).toBe(2);
    expect(children[0].getAttribute('aria-level')).toBe('2');
    expect(children[0].getAttribute('aria-setsize')).toBe('2');
    expect(children[0].getAttribute('aria-posinset')).toBe('1');
    expect(children[1].getAttribute('aria-posinset')).toBe('2');
  });

  it('ArrowDown/Up・ArrowRight/Left・Home/End・*・type-ahead のキーボードナビゲーションが動作する', () => {
    const fixture = TestBed.createComponent(NestedTreeHost);
    fixture.detectChanges();

    const getItem = (val: string) =>
      fixture.nativeElement.querySelector(`[data-fui-tree-item-value="${val}"]`) as HTMLElement;

    const src = getItem('src');
    src.focus();
    fixture.detectChanges();

    // ArrowRight expands closed branch
    src.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.openItems()).toEqual(['src']);

    // ArrowRight again on open branch moves to first child
    src.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(getItem('app'));

    // ArrowDown moves to next sibling
    getItem('app').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(getItem('main'));

    // ArrowLeft on leaf moves back to parent branch
    getItem('main').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
    );
    fixture.detectChanges();
    expect(document.activeElement).toBe(src);

    // ArrowLeft on open branch collapses it
    src.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.openItems()).toEqual([]);

    // End moves to last visible item
    src.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(getItem('pkg'));

    // Home moves to first visible item
    getItem('pkg').dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(src);

    // Type-ahead 'p' jumps to package.json
    src.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(getItem('pkg'));

    // Asterisk expands all sibling branches at level 1
    getItem('pkg').dispatchEvent(new KeyboardEvent('keydown', { key: '*', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.openItems()).toEqual(['src', 'docs']);
  });

  it('navigationMode="treegrid" が正しく動作する', () => {
    const fixture = TestBed.createComponent(NestedTreeHost);
    fixture.componentInstance.navigationMode.set('treegrid');
    fixture.detectChanges();

    const rootTree = fixture.nativeElement.querySelector('fui-tree') as HTMLElement;
    expect(rootTree.getAttribute('role')).toBe('treegrid');
  });

  it('createFuiHeadlessFlatTree を用いた FlatTree・混合選択・PersonaLayout が動作する', () => {
    const fixture = TestBed.createComponent(FlatTreeHost);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement as HTMLElement;
    const items = Array.from(hostEl.querySelectorAll<HTMLElement>('fui-flat-tree-item'));
    // team (open), alice, bob, ops
    expect(items.length).toBe(4);
    expect(items[0].getAttribute('aria-level')).toBe('1');
    expect(items[0].getAttribute('aria-setsize')).toBe('2');
    expect(items[0].getAttribute('aria-posinset')).toBe('1');
    expect(items[1].getAttribute('aria-level')).toBe('2');
    expect(items[1].getAttribute('aria-setsize')).toBe('2');
    expect(items[1].getAttribute('aria-posinset')).toBe('1');
    expect(items[3].getAttribute('aria-level')).toBe('1');
    expect(items[3].getAttribute('aria-posinset')).toBe('2');

    // Persona layout rendered for alice
    expect(items[1].querySelector('fui-tree-item-persona-layout')).toBeTruthy();

    // Check only alice -> parent 'team' becomes 'mixed'
    const aliceCheckbox = items[1].querySelector('input[type="checkbox"]') as HTMLInputElement;
    aliceCheckbox.click();
    fixture.detectChanges();

    expect(items[1].getAttribute('aria-checked')).toBe('true');
    expect(items[0].getAttribute('aria-checked')).toBe('mixed');

    // Check bob too -> parent 'team' becomes 'true'
    const bobCheckbox = items[2].querySelector('input[type="checkbox"]') as HTMLInputElement;
    bobCheckbox.click();
    fixture.detectChanges();

    expect(items[2].getAttribute('aria-checked')).toBe('true');
    expect(items[0].getAttribute('aria-checked')).toBe('true');

    // Collapse 'team' -> alice and bob are hidden from visibleItems
    items[0].click();
    fixture.detectChanges();
    const afterCollapse = fixture.nativeElement.querySelectorAll('fui-flat-tree-item');
    expect(afterCollapse.length).toBe(2);
  });

  it('FuiTreeItem の openChange 出力がクリックおよびキーボード展開で発火する', () => {
    const fixture = TestBed.createComponent(NestedTreeHost);
    fixture.detectChanges();

    const src = fixture.nativeElement.querySelector(
      '[data-fui-tree-item-value="src"]',
    ) as HTMLElement;
    src.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.srcItemOpenEvents.length).toBe(1);
    expect(fixture.componentInstance.srcItemOpenEvents[0].open).toBe(true);
    expect(fixture.componentInstance.srcItemOpenEvents[0].type).toBe('Click');

    src.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.srcItemOpenEvents.length).toBe(2);
    expect(fixture.componentInstance.srcItemOpenEvents[1].open).toBe(false);
    expect(fixture.componentInstance.srcItemOpenEvents[1].type).toBe('ArrowLeft');
  });

  it('SSR 環境でエラーなくレンダリングされる', async () => {
    const html = await renderApplication(
      (context) =>
        bootstrapApplication(TreeSsrRoot, { providers: [provideServerRendering()] }, context),
      {
        document:
          '<!doctype html><html><body><test-tree-ssr-root></test-tree-ssr-root></body></html>',
      },
    );

    expect(html).toContain('role="tree"');
    expect(html).toContain('role="treeitem"');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('Root');
    expect(html).toContain('Child');
  });

  it('SSR リクエスト間で value 未指定時のフォールバック ID が決定的に一致すること', async () => {
    const render = () =>
      renderApplication(
        (context) =>
          bootstrapApplication(
            TreeFallbackSsrRoot,
            { providers: [provideServerRendering()] },
            context,
          ),
        {
          document:
            '<!doctype html><html><body><test-tree-fallback-ssr-root></test-tree-fallback-ssr-root></body></html>',
        },
      );

    const firstHtml = await render();
    const secondHtml = await render();

    expect(firstHtml).toContain('data-fui-tree-item-value="fui-tree-item-1"');
    expect(firstHtml).toContain('data-fui-tree-item-value="fui-tree-item-2"');
    expect(secondHtml).toContain('data-fui-tree-item-value="fui-tree-item-1"');
    expect(secondHtml).toContain('data-fui-tree-item-value="fui-tree-item-2"');
  });
});
