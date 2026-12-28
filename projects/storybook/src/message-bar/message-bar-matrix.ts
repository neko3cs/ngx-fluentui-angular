import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiMessageBar,
  FuiMessageBarActions,
  FuiMessageBarBody,
  FuiMessageBarTitle,
} from '@neko3cs/ngx-fluentui-angular/message-bar';
import { MESSAGE_BAR_INTENTS, MESSAGE_BAR_SHAPES } from './message-bar-options';

@Component({
  selector: 'sb-message-bar-matrix',
  imports: [FuiButton, FuiMessageBar, FuiMessageBarActions, FuiMessageBarBody, FuiMessageBarTitle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './message-bar-matrix.html',
})
export class MessageBarMatrix {
  protected readonly intents = MESSAGE_BAR_INTENTS;
  protected readonly shapes = MESSAGE_BAR_SHAPES;
}
