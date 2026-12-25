import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  FuiAvatar,
  FuiAvatarGroup,
  FuiAvatarGroupItem,
} from '@neko3cs/ngx-fluentui-angular/avatar';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiAvatar, FuiAvatarGroup, FuiAvatarGroupItem],
  selector: 'app-avatar-demo-page',
  templateUrl: './avatar-demo.page.html',
})
export class AvatarDemoPage {}
