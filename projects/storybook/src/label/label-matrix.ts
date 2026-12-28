import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiLabel } from '@neko3cs/ngx-fluentui-angular/label';
import { LABEL_SIZES, LABEL_STATES, LABEL_WEIGHTS } from './label-options';

@Component({
  selector: 'sb-label-matrix',
  imports: [FuiLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './label-matrix.html',
})
export class LabelMatrix {
  protected readonly weights = LABEL_WEIGHTS;
  protected readonly sizes = LABEL_SIZES;
  protected readonly states = LABEL_STATES;
}
