import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiDivider } from '@neko3cs/ngx-fluentui-angular/divider';
import { DIVIDER_ALIGN_CONTENTS, DIVIDER_APPEARANCES, DIVIDER_STATES } from './divider-options';

@Component({
  selector: 'sb-divider-matrix',
  imports: [FuiDivider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './divider-matrix.html',
})
export class DividerMatrix {
  protected readonly appearances = DIVIDER_APPEARANCES;
  protected readonly alignContents = DIVIDER_ALIGN_CONTENTS;
  protected readonly states = DIVIDER_STATES;
}
