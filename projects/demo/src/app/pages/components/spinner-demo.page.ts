import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiSpinner } from '@neko3cs/ngx-fluentui-angular/spinner';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiSpinner],
  selector: 'app-spinner-demo-page',
  templateUrl: './spinner-demo.page.html',
})
export class SpinnerDemoPage {}
