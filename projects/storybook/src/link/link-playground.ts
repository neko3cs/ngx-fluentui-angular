import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FuiLink, type FuiLinkAppearance } from '@neko3cs/ngx-fluentui-angular/link';

@Component({
  selector: 'sb-link-playground',
  imports: [FuiLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './link-playground.html',
})
export class LinkPlayground {
  readonly text = input('This is a link');
  readonly appearance = input<FuiLinkAppearance>('default');
  readonly inline = input(false);
  readonly disabled = input(false);
  readonly disabledFocusable = input(false);
  readonly asButton = input(false);
}
