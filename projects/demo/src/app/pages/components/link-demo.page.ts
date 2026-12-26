import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiLink } from '@neko3cs/ngx-fluentui-angular/link';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiLink],
  selector: 'app-link-demo-page',
  templateUrl: './link-demo.page.html',
})
export class LinkDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly clicks = signal(0);
}
