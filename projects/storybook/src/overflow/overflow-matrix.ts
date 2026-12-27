import { ChangeDetectionStrategy, Component } from '@angular/core';
import { OverflowPlayground } from './overflow-playground';

@Component({
  selector: 'sb-overflow-matrix',
  imports: [OverflowPlayground],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './overflow-matrix.html',
})
export class OverflowMatrix {}
