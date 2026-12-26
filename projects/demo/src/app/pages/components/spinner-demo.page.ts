import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiSpinner } from '@neko3cs/ngx-fluentui-angular/spinner';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton, FuiSpinner],
  selector: 'app-spinner-demo-page',
  templateUrl: './spinner-demo.page.html',
})
export class SpinnerDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly isLoading = signal(false);
}
