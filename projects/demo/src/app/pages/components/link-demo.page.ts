import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FuiLink } from '@neko3cs/ngx-fluentui-angular/link';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiLink],
  selector: 'app-link-demo-page',
  templateUrl: './link-demo.page.html',
})
export class LinkDemoPage {
  protected readonly clicks = signal(0);
}
