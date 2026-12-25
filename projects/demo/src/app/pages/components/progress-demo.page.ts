import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiProgressBar } from '@neko3cs/ngx-fluentui-angular/progress';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiField, FuiProgressBar],
  selector: 'app-progress-demo-page',
  templateUrl: './progress-demo.page.html',
})
export class ProgressDemoPage {}
