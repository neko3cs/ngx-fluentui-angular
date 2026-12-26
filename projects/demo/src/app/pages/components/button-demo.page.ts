import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  FuiButton,
  FuiButtonIcon,
  FuiCompoundButton,
  FuiToggleButton,
} from '@neko3cs/ngx-fluentui-angular/button';
import { DemoLocaleService } from '../../demo-locale.service';

const PLUS_PATH =
  'M10 3a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5h-5.5a.75.75 0 0 1 0-1.5h5.5v-5.5A.75.75 0 0 1 10 3Z';
const ARROW_PATH =
  'M10.22 4.22a.75.75 0 0 1 1.06 0l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 1 1-1.06-1.06l3.97-3.97H4a.75.75 0 0 1 0-1.5h10.19l-3.97-3.97a.75.75 0 0 1 0-1.06Z';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton, FuiButtonIcon, FuiCompoundButton, FuiToggleButton],
  selector: 'app-button-demo-page',
  templateUrl: './button-demo.page.html',
})
export class ButtonDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly plusPath = PLUS_PATH;
  protected readonly arrowPath = ARROW_PATH;
  protected readonly clicks = signal(0);
  protected readonly toggled = signal(false);

  protected inc(): void {
    this.clicks.update((n) => n + 1);
  }

  protected onAnchor(event: MouseEvent): void {
    event.preventDefault();
    this.inc();
  }
}
