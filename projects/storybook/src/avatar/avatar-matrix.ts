import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiAvatar } from '@neko3cs/ngx-fluentui-angular/avatar';
import { AVATAR_SIZES } from './avatar-options';

@Component({
  selector: 'sb-avatar-matrix',
  imports: [FuiAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './avatar-matrix.html',
})
export class AvatarMatrix {
  protected readonly sizes = AVATAR_SIZES;
}
