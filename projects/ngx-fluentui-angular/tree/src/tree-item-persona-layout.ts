import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';
import { FuiTreeItemLayoutBase } from './tree-item-layout';

@Component({
  selector: 'fui-tree-item-persona-layout',
  templateUrl: './tree-item-persona-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'fui-tree-item-persona-layout',
    '[class.fui-tree-item-persona-layout--small]': 'size() === "small"',
    '[class.fui-tree-item-persona-layout--leaf]': 'itemType() === "leaf"',
    '[class.fui-tree-item-persona-layout--branch]': 'itemType() === "branch"',
    '[class.fui-tree-item-persona-layout--subtle-alpha]': 'appearance() === "subtle-alpha"',
    '[class.fui-tree-item-persona-layout--transparent]': 'appearance() === "transparent"',
  },
})
export class FuiTreeItemPersonaLayout extends FuiTreeItemLayoutBase {
  readonly description = input<string | undefined>(undefined);
}
