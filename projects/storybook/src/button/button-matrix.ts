import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiButton, FuiButtonIcon } from '@neko3cs/ngx-fluentui-angular/button';
import { BUTTON_APPEARANCES, BUTTON_SIZES, BUTTON_STATES } from './button-options';

@Component({
  selector: 'sb-button-matrix',
  imports: [FuiButton, FuiButtonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './button-matrix.html',
})
export class ButtonMatrix {
  protected readonly appearances = BUTTON_APPEARANCES;
  protected readonly sizes = BUTTON_SIZES;
  protected readonly states = BUTTON_STATES;
}
