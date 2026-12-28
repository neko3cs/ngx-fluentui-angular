import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FuiSlider, type FuiSliderSize } from '@neko3cs/ngx-fluentui-angular/slider';

@Component({
  selector: 'sb-slider-playground',
  imports: [FuiSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './slider-playground.html',
})
export class SliderPlayground {
  readonly size = input<FuiSliderSize>('medium');
  readonly vertical = input(false);
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input<number | undefined>(undefined);
  readonly disabled = input(false);
}
