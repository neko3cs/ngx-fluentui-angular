import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiRadio,
  FuiRadioGroup,
  type FuiRadioGroupLayout,
} from '@neko3cs/ngx-fluentui-angular/radio';
import { RADIO_OPTIONS } from './radio-options';

@Component({
  selector: 'sb-radio-playground',
  imports: [FuiRadio, FuiRadioGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './radio-playground.html',
})
export class RadioPlayground {
  protected readonly options = RADIO_OPTIONS;
  readonly layout = input<FuiRadioGroupLayout>('vertical');
  readonly disabled = input(false);
}
