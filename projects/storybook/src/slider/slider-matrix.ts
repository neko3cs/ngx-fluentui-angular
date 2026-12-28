import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiSlider } from '@neko3cs/ngx-fluentui-angular/slider';
import { SLIDER_SIZES, SLIDER_STATES } from './slider-options';

@Component({
  selector: 'sb-slider-matrix',
  imports: [FuiSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './slider-matrix.html',
})
export class SliderMatrix {
  protected readonly sizes = SLIDER_SIZES;
  protected readonly states = SLIDER_STATES;
}
