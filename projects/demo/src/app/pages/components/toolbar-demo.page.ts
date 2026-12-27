import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  FuiToolbar,
  FuiToolbarButton,
  type FuiToolbarCheckedValues,
  FuiToolbarDivider,
  FuiToolbarGroup,
  FuiToolbarRadioButton,
  FuiToolbarRadioGroup,
  FuiToolbarToggleButton,
} from '@neko3cs/ngx-fluentui-angular/toolbar';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuiToolbar,
    FuiToolbarButton,
    FuiToolbarToggleButton,
    FuiToolbarRadioButton,
    FuiToolbarRadioGroup,
    FuiToolbarGroup,
    FuiToolbarDivider,
  ],
  selector: 'app-toolbar-demo-page',
  templateUrl: './toolbar-demo.page.html',
})
export class ToolbarDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly checkedValues = signal<FuiToolbarCheckedValues>({
    textOptions: ['bold'],
    align: ['left'],
  });
  protected readonly lastAction = signal<string>('');

  protected formatState(): string {
    const state = this.checkedValues();
    const styles = (state['textOptions'] ?? []).join(', ') || '(none)';
    const align = (state['align'] ?? [])[0] ?? '(none)';
    return `textOptions: [${styles}] · align: ${align}`;
  }
}
