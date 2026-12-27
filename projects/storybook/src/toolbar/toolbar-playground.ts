import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import {
  FuiToolbar,
  FuiToolbarButton,
  type FuiToolbarCheckedValues,
  FuiToolbarDivider,
  FuiToolbarGroup,
  FuiToolbarRadioButton,
  FuiToolbarRadioGroup,
  type FuiToolbarSize,
  FuiToolbarToggleButton,
} from '@neko3cs/ngx-fluentui-angular/toolbar';

@Component({
  selector: 'sb-toolbar-playground',
  imports: [
    FuiToolbar,
    FuiToolbarButton,
    FuiToolbarToggleButton,
    FuiToolbarRadioButton,
    FuiToolbarRadioGroup,
    FuiToolbarGroup,
    FuiToolbarDivider,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toolbar-playground.html',
})
export class ToolbarPlayground {
  readonly size = input<FuiToolbarSize>('medium');
  readonly vertical = input(false);
  protected readonly checkedValues = signal<FuiToolbarCheckedValues>({
    textOptions: ['bold'],
    align: ['left'],
  });
}
