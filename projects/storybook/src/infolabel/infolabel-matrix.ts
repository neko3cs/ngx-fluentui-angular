import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiInfoLabel } from '@neko3cs/ngx-fluentui-angular/infolabel';
import { INFOLABEL_SIZES, INFOLABEL_STATES, INFOLABEL_WEIGHTS } from './infolabel-options';

@Component({
  selector: 'sb-infolabel-matrix',
  imports: [FuiInfoLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './infolabel-matrix.html',
})
export class InfoLabelMatrix {
  protected readonly sizes = INFOLABEL_SIZES;
  protected readonly weights = INFOLABEL_WEIGHTS;
  protected readonly states = INFOLABEL_STATES;
}
