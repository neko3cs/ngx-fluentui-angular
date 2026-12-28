import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiProgressBar } from '@neko3cs/ngx-fluentui-angular/progress';
import {
  PROGRESS_COLORS,
  PROGRESS_SHAPES,
  PROGRESS_STATES,
  PROGRESS_THICKNESSES,
} from './progress-options';

@Component({
  selector: 'sb-progress-matrix',
  imports: [FuiProgressBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './progress-matrix.html',
})
export class ProgressMatrix {
  protected readonly colors = PROGRESS_COLORS;
  protected readonly shapes = PROGRESS_SHAPES;
  protected readonly thicknesses = PROGRESS_THICKNESSES;
  protected readonly states = PROGRESS_STATES;
}
