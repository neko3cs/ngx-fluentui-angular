import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';
import { INPUT_APPEARANCES, INPUT_SIZES, INPUT_STATES } from './input-options';

@Component({
  selector: 'sb-input-matrix',
  imports: [FuiInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './input-matrix.html',
})
export class InputMatrix {
  protected readonly appearances = INPUT_APPEARANCES;
  protected readonly sizes = INPUT_SIZES;
  protected readonly states = INPUT_STATES;
}
