import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  FuiAvatar,
  FuiAvatarGroup,
  FuiAvatarGroupItem,
  FuiAvatarGroupPopover,
} from '@neko3cs/ngx-fluentui-angular/avatar';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiAvatar, FuiAvatarGroup, FuiAvatarGroupItem, FuiAvatarGroupPopover],
  selector: 'app-avatar-demo-page',
  templateUrl: './avatar-demo.page.html',
})
export class AvatarDemoPage {
  protected readonly overflow = [
    'Allan Munger',
    'Daisy Phillips',
    'Erik Nason',
    'Katri Athokas',
    'Colin Ballinger',
    'Lydia Bauer',
    'Amanda Brady',
  ];
}
