import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiAvatar } from '@neko3cs/ngx-fluentui-angular/avatar';
import {
  createFuiHeadlessFlatTree,
  FuiFlatTree,
  FuiFlatTreeItem,
  FuiTree,
  FuiTreeItem,
  FuiTreeItemLayout,
  FuiTreeItemPersonaLayout,
  type FuiTreeItemValue,
  type FuiTreeOpenChangeData,
} from '@neko3cs/ngx-fluentui-angular/tree';
import { DemoLocaleService } from '../../demo-locale.service';

interface TeamNode {
  readonly value: string;
  readonly parentValue?: string;
  readonly label: string;
  readonly role?: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuiAvatar,
    FuiTree,
    FuiTreeItem,
    FuiTreeItemLayout,
    FuiTreeItemPersonaLayout,
    FuiFlatTree,
    FuiFlatTreeItem,
  ],
  selector: 'app-tree-demo-page',
  templateUrl: './tree-demo.page.html',
})
export class TreeDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly nestedOpenItems = signal<readonly FuiTreeItemValue[]>(['projects']);

  protected readonly flatNodes = signal<readonly TeamNode[]>([
    { value: 'eng', label: 'Engineering' },
    { value: 'aoi', parentValue: 'eng', label: 'Aoi Sato', role: 'Staff Engineer' },
    { value: 'kenji', parentValue: 'eng', label: 'Kenji Tanaka', role: 'Design Systems' },
    { value: 'design', label: 'Design' },
    { value: 'mina', parentValue: 'design', label: 'Mina Suzuki', role: 'Principal Designer' },
  ]);

  protected readonly flatTree = createFuiHeadlessFlatTree(this.flatNodes, {
    defaultOpenItems: ['eng'],
    selectionMode: 'multiselect',
  });

  protected readonly lazyOpenItems = signal<readonly FuiTreeItemValue[]>([]);
  protected readonly lazyLoaded = signal(false);
  protected readonly lazyChildren = signal<readonly string[]>([]);

  protected onLazyOpenChange(event: FuiTreeOpenChangeData): void {
    if (event.value === 'remote' && event.open && !this.lazyLoaded()) {
      this.lazyLoaded.set(true);
      this.lazyChildren.set(['api-client.ts', 'schema.json', 'README.md']);
    }
  }
}
