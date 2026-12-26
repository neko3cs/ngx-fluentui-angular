import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AVATAR_GROUP_LAYOUTS, AVATAR_SIZES } from './avatar-group-options';
import { AvatarGroupPlayground } from './avatar-group-playground';

@Component({
  selector: 'sb-avatar-group-matrix',
  imports: [AvatarGroupPlayground],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './avatar-group-matrix.html',
})
export class AvatarGroupMatrix {
  protected readonly sizes = AVATAR_SIZES;
  protected readonly layouts = AVATAR_GROUP_LAYOUTS;
}
