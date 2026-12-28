import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiImage } from '@neko3cs/ngx-fluentui-angular/image';
import { IMAGE_FITS, IMAGE_SAMPLE_SRC, IMAGE_SHAPES } from './image-options';

@Component({
  selector: 'sb-image-matrix',
  imports: [FuiImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './image-matrix.html',
})
export class ImageMatrix {
  protected readonly src = IMAGE_SAMPLE_SRC;
  protected readonly fits = IMAGE_FITS;
  protected readonly shapes = IMAGE_SHAPES;
}
