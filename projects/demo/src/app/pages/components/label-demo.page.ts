import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FuiLabel } from '@neko3cs/ngx-fluentui-angular/label';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiLabel],
  selector: 'app-label-demo-page',
  templateUrl: './label-demo.page.html',
})
export class LabelDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
}
