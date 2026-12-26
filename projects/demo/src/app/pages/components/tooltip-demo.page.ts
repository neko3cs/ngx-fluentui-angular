import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FuiButton, FuiButtonIcon } from '@neko3cs/ngx-fluentui-angular/button';
import { type FuiPositioning, FuiTooltip } from '@neko3cs/ngx-fluentui-angular/tooltip';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton, FuiButtonIcon, FuiTooltip],
  selector: 'app-tooltip-demo-page',
  templateUrl: './tooltip-demo.page.html',
})
export class TooltipDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly plusPath =
    'M10 3a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5h-5.5a.75.75 0 0 1 0-1.5h5.5v-5.5A.75.75 0 0 1 10 3Z';
  protected readonly positionings: readonly FuiPositioning[] = [
    'above',
    'above-start',
    'above-end',
    'below',
    'below-start',
    'below-end',
    'before',
    'before-top',
    'before-bottom',
    'after',
    'after-top',
    'after-bottom',
  ];
}
