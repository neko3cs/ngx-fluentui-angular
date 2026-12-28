import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiText } from '@neko3cs/ngx-fluentui-angular/text';
import { TEXT_FONTS, TEXT_SIZES, TEXT_WEIGHTS } from './text-options';

@Component({
  selector: 'sb-text-matrix',
  imports: [FuiText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './text-matrix.html',
})
export class TextMatrix {
  protected readonly sizes = TEXT_SIZES;
  protected readonly weights = TEXT_WEIGHTS;
  protected readonly fonts = TEXT_FONTS;
}
