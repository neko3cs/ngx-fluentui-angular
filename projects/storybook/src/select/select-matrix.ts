import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiSelect } from '@neko3cs/ngx-fluentui-angular/select';
import { SELECT_APPEARANCES, SELECT_OPTIONS, SELECT_SIZES, SELECT_STATES } from './select-options';

@Component({
  selector: 'sb-select-matrix',
  imports: [FuiSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './select-matrix.html',
})
export class SelectMatrix {
  protected readonly appearances = SELECT_APPEARANCES;
  protected readonly sizes = SELECT_SIZES;
  protected readonly options = SELECT_OPTIONS;
  protected readonly states = SELECT_STATES;
}
