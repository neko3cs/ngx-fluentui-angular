import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiSpinner } from '@neko3cs/ngx-fluentui-angular/spinner';
import { SPINNER_LABEL_POSITIONS, SPINNER_SIZES } from './spinner-options';

@Component({
  selector: 'sb-spinner-matrix',
  imports: [FuiSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './spinner-matrix.html',
})
export class SpinnerMatrix {
  protected readonly sizes = SPINNER_SIZES;
  protected readonly labelPositions = SPINNER_LABEL_POSITIONS;
}
