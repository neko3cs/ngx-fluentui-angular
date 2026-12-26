import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  FuiBadge,
  type FuiBadgeAppearance,
  type FuiBadgeColor,
  FuiCounterBadge,
  FuiPresenceBadge,
} from '@neko3cs/ngx-fluentui-angular/badge';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiBadge, FuiCounterBadge, FuiPresenceBadge],
  selector: 'app-badge-demo-page',
  templateUrl: './badge-demo.page.html',
})
export class BadgeDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly appearances: readonly FuiBadgeAppearance[] = [
    'filled',
    'ghost',
    'outline',
    'tint',
  ];
  protected readonly colors: readonly { value: FuiBadgeColor; labelJa: string }[] = [
    { value: 'brand', labelJa: 'ブランド' },
    { value: 'danger', labelJa: '危険' },
    { value: 'important', labelJa: '重要' },
    { value: 'informative', labelJa: '情報' },
    { value: 'severe', labelJa: '重大' },
    { value: 'subtle', labelJa: '控えめ' },
    { value: 'success', labelJa: '成功' },
    { value: 'warning', labelJa: '警告' },
  ];
}
