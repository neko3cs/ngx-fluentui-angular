import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiButton, FuiButtonIcon } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiDialogTrigger } from '@neko3cs/ngx-fluentui-angular/dialog';
import {
  FuiDrawer,
  FuiDrawerBody,
  FuiDrawerContent,
  FuiDrawerFooter,
  FuiDrawerHeader,
  FuiDrawerHeaderAction,
  FuiDrawerHeaderTitle,
  type FuiDrawerType,
  FuiInlineDrawer,
  FuiOverlayDrawer,
} from '@neko3cs/ngx-fluentui-angular/drawer';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuiButton,
    FuiButtonIcon,
    FuiDialogTrigger,
    FuiDrawer,
    FuiDrawerBody,
    FuiDrawerContent,
    FuiDrawerFooter,
    FuiDrawerHeader,
    FuiDrawerHeaderAction,
    FuiDrawerHeaderTitle,
    FuiField,
    FuiInlineDrawer,
    FuiInput,
    FuiOverlayDrawer,
  ],
  selector: 'app-drawer-demo-page',
  templateUrl: './drawer-demo.page.html',
})
export class DrawerDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly dismissPath =
    'M4.09 4.22l.06-.07a.5.5 0 0 1 .63-.06l.07.06L10 9.29l5.15-5.14a.5.5 0 0 1 .63-.06l.07.06c.18.17.2.44.06.63l-.06.07L10.71 10l5.14 5.15c.18.17.2.44.06.63l-.06.07a.5.5 0 0 1-.63.06l-.07-.06L10 10.71l-5.15 5.14a.5.5 0 0 1-.63.06l-.07-.06a.5.5 0 0 1-.06-.63l.06-.07L9.29 10 4.15 4.85a.5.5 0 0 1-.06-.63Z';
  protected readonly variants = [
    { position: 'start', size: 'small' },
    { position: 'end', size: 'medium' },
    { position: 'bottom', size: 'small' },
    { position: 'start', size: 'full' },
  ] as const;
  protected readonly lines = Array.from({ length: 40 }, (_, i) => i + 1);
  protected readonly inlineOpen = signal(true);
  protected readonly switchOpen = signal(false);
  protected readonly type = signal<FuiDrawerType>('inline');
}
