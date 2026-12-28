import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiText,
  type FuiTextAlign,
  type FuiTextFont,
  type FuiTextSize,
  type FuiTextWeight,
} from '@neko3cs/ngx-fluentui-angular/text';

@Component({
  selector: 'sb-text-playground',
  imports: [FuiText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './text-playground.html',
})
export class TextPlayground {
  readonly text = input('The quick brown fox jumps over the lazy dog.');
  readonly size = input<FuiTextSize>(300);
  readonly weight = input<FuiTextWeight>('regular');
  readonly font = input<FuiTextFont>('base');
  readonly align = input<FuiTextAlign>('start');
  readonly italic = input(false);
  readonly underline = input(false);
  readonly strikethrough = input(false);
  readonly truncate = input(false);
  readonly wrap = input(true);
  readonly block = input(false);
}
