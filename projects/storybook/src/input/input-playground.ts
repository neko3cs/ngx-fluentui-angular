import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiInput,
  type FuiInputAppearance,
  FuiInputContentAfter,
  FuiInputContentBefore,
  type FuiInputSize,
} from '@neko3cs/ngx-fluentui-angular/input';
import type { InputType } from './input-options';

@Component({
  selector: 'sb-input-playground',
  imports: [FuiInput, FuiInputContentAfter, FuiInputContentBefore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './input-playground.html',
})
export class InputPlayground {
  readonly placeholder = input('Placeholder');
  readonly appearance = input<FuiInputAppearance>('outline');
  readonly size = input<FuiInputSize>('medium');
  readonly type = input<InputType>('text');
  readonly contentBefore = input('');
  readonly contentAfter = input('');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly invalid = input(false);
}
