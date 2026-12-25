import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiBadge, FuiCounterBadge, FuiPresenceBadge } from '@neko3cs/ngx-fluentui-angular/badge';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiBadge, FuiCounterBadge, FuiPresenceBadge],
  selector: 'app-badge-demo-page',
  templateUrl: './badge-demo.page.html',
})
export class BadgeDemoPage {}
