import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FuiInfoLabel } from '@neko3cs/ngx-fluentui-angular/infolabel';
import type { FuiLabelSize, FuiLabelWeight } from '@neko3cs/ngx-fluentui-angular/label';

@Component({
  selector: 'sb-infolabel-playground',
  imports: [FuiInfoLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './infolabel-playground.html',
})
export class InfoLabelPlayground {
  readonly label = input('Example label');
  readonly info = input('This is example information for an InfoLabel.');
  readonly size = input<FuiLabelSize>('medium');
  readonly weight = input<FuiLabelWeight>('regular');
  readonly required = input(false);
  readonly disabled = input(false);
}
