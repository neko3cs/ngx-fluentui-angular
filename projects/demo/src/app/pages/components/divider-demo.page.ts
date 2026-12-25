import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiDivider } from '@neko3cs/ngx-fluentui-angular/divider';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiDivider],
  selector: 'app-divider-demo-page',
  templateUrl: './divider-demo.page.html',
})
export class DividerDemoPage {}
