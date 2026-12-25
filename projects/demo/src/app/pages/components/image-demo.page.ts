import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiImage } from '@neko3cs/ngx-fluentui-angular/image';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiImage],
  selector: 'app-image-demo-page',
  templateUrl: './image-demo.page.html',
})
export class ImageDemoPage {}
