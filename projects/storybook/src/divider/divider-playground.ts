import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiDivider,
  type FuiDividerAlignContent,
  type FuiDividerAppearance,
} from '@neko3cs/ngx-fluentui-angular/divider';

@Component({
  selector: 'sb-divider-playground',
  imports: [FuiDivider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './divider-playground.html',
})
export class DividerPlayground {
  readonly label = input('Section');
  readonly appearance = input<FuiDividerAppearance>('default');
  readonly alignContent = input<FuiDividerAlignContent>('center');
  readonly inset = input(false);
  readonly vertical = input(false);
}
