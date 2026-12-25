import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiSpinner } from '@neko3cs/ngx-fluentui-angular/spinner';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton, FuiSpinner],
  selector: 'app-spinner-demo-page',
  templateUrl: './spinner-demo.page.html',
})
export class SpinnerDemoPage {
  protected readonly isLoading = signal(false);
}
