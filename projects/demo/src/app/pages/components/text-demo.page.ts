import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FuiText } from '@neko3cs/ngx-fluentui-angular/text';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiText],
  selector: 'app-text-demo-page',
  templateUrl: './text-demo.page.html',
})
export class TextDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
}
