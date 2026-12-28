import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiLink } from '@neko3cs/ngx-fluentui-angular/link';
import { LINK_APPEARANCES, LINK_STATES } from './link-options';

@Component({
  selector: 'sb-link-matrix',
  imports: [FuiLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './link-matrix.html',
})
export class LinkMatrix {
  protected readonly appearances = LINK_APPEARANCES;
  protected readonly states = LINK_STATES;
}
