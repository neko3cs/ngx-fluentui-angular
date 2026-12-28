import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiTextarea,
  type FuiTextareaAppearance,
  type FuiTextareaResize,
  type FuiTextareaSize,
} from '@neko3cs/ngx-fluentui-angular/textarea';

@Component({
  selector: 'sb-textarea-playground',
  imports: [FuiTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './textarea-playground.html',
})
export class TextareaPlayground {
  readonly placeholder = input('Placeholder');
  readonly appearance = input<FuiTextareaAppearance>('outline');
  readonly size = input<FuiTextareaSize>('medium');
  readonly resize = input<FuiTextareaResize>('none');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly invalid = input(false);
}
