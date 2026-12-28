import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiImage,
  type FuiImageFit,
  type FuiImageShape,
} from '@neko3cs/ngx-fluentui-angular/image';
import { IMAGE_SAMPLE_SRC } from './image-options';

@Component({
  selector: 'sb-image-playground',
  imports: [FuiImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './image-playground.html',
})
export class ImagePlayground {
  protected readonly src = IMAGE_SAMPLE_SRC;
  readonly fit = input<FuiImageFit>('default');
  readonly shape = input<FuiImageShape>('square');
  readonly bordered = input(false);
  readonly shadow = input(false);
  readonly block = input(false);
}
