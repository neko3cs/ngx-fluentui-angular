import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  FuiToolbar,
  FuiToolbarButton,
  FuiToolbarDivider,
} from '@neko3cs/ngx-fluentui-angular/toolbar';

@Component({
  selector: 'sb-toolbar-matrix',
  imports: [FuiToolbar, FuiToolbarButton, FuiToolbarDivider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toolbar-matrix.html',
})
export class ToolbarMatrix {}
