import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiMessageBar,
  FuiMessageBarActions,
  FuiMessageBarBody,
  type FuiMessageBarIntent,
  type FuiMessageBarLayout,
  type FuiMessageBarShape,
  FuiMessageBarTitle,
} from '@neko3cs/ngx-fluentui-angular/message-bar';

@Component({
  selector: 'sb-message-bar-playground',
  imports: [FuiButton, FuiMessageBar, FuiMessageBarActions, FuiMessageBarBody, FuiMessageBarTitle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './message-bar-playground.html',
})
export class MessageBarPlayground {
  readonly intent = input<FuiMessageBarIntent>('info');
  readonly layout = input<FuiMessageBarLayout>('auto');
  readonly shape = input<FuiMessageBarShape>('rounded');
  readonly title = input('Descriptive title');
  readonly body = input('Message providing information to the user with actionable insights.');
  readonly showActions = input(true);
}
