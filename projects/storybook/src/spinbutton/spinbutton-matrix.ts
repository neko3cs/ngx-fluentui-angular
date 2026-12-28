import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiSpinButton } from '@neko3cs/ngx-fluentui-angular/spinbutton';
import { SPINBUTTON_APPEARANCES, SPINBUTTON_SIZES, SPINBUTTON_STATES } from './spinbutton-options';

@Component({
  selector: 'sb-spinbutton-matrix',
  imports: [FuiSpinButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './spinbutton-matrix.html',
})
export class SpinButtonMatrix {
  protected readonly appearances = SPINBUTTON_APPEARANCES;
  protected readonly sizes = SPINBUTTON_SIZES;
  protected readonly states = SPINBUTTON_STATES;
}
