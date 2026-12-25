import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiLabel } from '@neko3cs/ngx-fluentui-angular/label';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiLabel],
  selector: 'app-label-demo-page',
  templateUrl: './label-demo.page.html',
})
export class LabelDemoPage {}
