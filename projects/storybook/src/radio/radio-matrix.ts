import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiRadio, FuiRadioGroup } from '@neko3cs/ngx-fluentui-angular/radio';
import { RADIO_LAYOUTS, RADIO_OPTIONS, RADIO_STATES } from './radio-options';

@Component({
  selector: 'sb-radio-matrix',
  imports: [FuiRadio, FuiRadioGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './radio-matrix.html',
})
export class RadioMatrix {
  protected readonly layouts = RADIO_LAYOUTS;
  protected readonly options = RADIO_OPTIONS;
  protected readonly states = RADIO_STATES;
}
