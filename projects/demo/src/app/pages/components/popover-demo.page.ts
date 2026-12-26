import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';
import {
  FuiPopover,
  FuiPopoverSurface,
  FuiPopoverTrigger,
} from '@neko3cs/ngx-fluentui-angular/popover';
import { FluentProvider, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FluentProvider,
    FuiButton,
    FuiField,
    FuiInput,
    FuiPopover,
    FuiPopoverSurface,
    FuiPopoverTrigger,
  ],
  selector: 'app-popover-demo-page',
  templateUrl: './popover-demo.page.html',
})
export class PopoverDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly darkTheme = webDarkTheme;
  protected readonly open = signal(false);
  protected readonly variants = [
    { appearance: 'normal', size: 'small' },
    { appearance: 'inverted', size: 'medium' },
    { appearance: 'brand', size: 'large' },
  ] as const;
}
