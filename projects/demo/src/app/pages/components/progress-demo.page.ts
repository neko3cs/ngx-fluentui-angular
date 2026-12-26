import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiProgressBar } from '@neko3cs/ngx-fluentui-angular/progress';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiField, FuiProgressBar],
  selector: 'app-progress-demo-page',
  templateUrl: './progress-demo.page.html',
})
export class ProgressDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
}
