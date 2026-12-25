import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiButton,
  type FuiButtonAppearance,
  FuiButtonIcon,
  type FuiButtonIconPosition,
  type FuiButtonShape,
  type FuiButtonSize,
} from '@neko3cs/ngx-fluentui-angular/button';
import type { ButtonContent } from './button-options';

@Component({
  selector: 'sb-button-playground',
  imports: [FuiButton, FuiButtonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './button-playground.html',
})
export class ButtonPlayground {
  readonly label = input('Button');
  readonly content = input<ButtonContent>('text');
  readonly appearance = input<FuiButtonAppearance>('secondary');
  readonly size = input<FuiButtonSize>('medium');
  readonly shape = input<FuiButtonShape>('rounded');
  readonly iconPosition = input<FuiButtonIconPosition>('before');
  readonly disabled = input(false);
  readonly disabledFocusable = input(false);
}
