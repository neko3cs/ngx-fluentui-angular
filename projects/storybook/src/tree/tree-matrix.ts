import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FuiAvatar } from '@neko3cs/ngx-fluentui-angular/avatar';
import {
  FuiTree,
  FuiTreeItem,
  FuiTreeItemLayout,
  FuiTreeItemPersonaLayout,
  type FuiTreeItemValue,
} from '@neko3cs/ngx-fluentui-angular/tree';

@Component({
  selector: 'sb-tree-matrix',
  imports: [FuiAvatar, FuiTree, FuiTreeItem, FuiTreeItemLayout, FuiTreeItemPersonaLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tree-matrix.html',
})
export class TreeMatrix {
  protected readonly smallOpen = signal<readonly FuiTreeItemValue[]>(['small-root']);
  protected readonly mediumOpen = signal<readonly FuiTreeItemValue[]>(['med-root']);
  protected readonly personaOpen = signal<readonly FuiTreeItemValue[]>(['team']);
}
