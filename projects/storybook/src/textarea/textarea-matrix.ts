import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiTextarea } from '@neko3cs/ngx-fluentui-angular/textarea';
import { TEXTAREA_APPEARANCES, TEXTAREA_SIZES, TEXTAREA_STATES } from './textarea-options';

@Component({
  selector: 'sb-textarea-matrix',
  imports: [FuiTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './textarea-matrix.html',
})
export class TextareaMatrix {
  protected readonly appearances = TEXTAREA_APPEARANCES;
  protected readonly sizes = TEXTAREA_SIZES;
  protected readonly states = TEXTAREA_STATES;
}
