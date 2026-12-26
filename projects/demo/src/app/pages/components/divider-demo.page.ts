import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FuiDivider } from '@neko3cs/ngx-fluentui-angular/divider';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiDivider],
  selector: 'app-divider-demo-page',
  templateUrl: './divider-demo.page.html',
})
export class DividerDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
}
