import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiTag, FuiTagGroup } from '@neko3cs/ngx-fluentui-angular/tags';
import { TAG_APPEARANCES, TAG_SHAPES, TAG_SIZES } from './tags-options';

@Component({
  selector: 'sb-tags-matrix',
  imports: [FuiTag, FuiTagGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tags-matrix.html',
})
export class TagsMatrix {
  protected readonly appearances = TAG_APPEARANCES;
  protected readonly sizes = TAG_SIZES;
  protected readonly shapes = TAG_SHAPES;
}
