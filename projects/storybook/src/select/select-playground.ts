import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiSelect,
  type FuiSelectAppearance,
  type FuiSelectSize,
} from '@neko3cs/ngx-fluentui-angular/select';
import { SELECT_OPTIONS } from './select-options';

@Component({
  selector: 'sb-select-playground',
  imports: [FuiSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './select-playground.html',
})
export class SelectPlayground {
  protected readonly options = SELECT_OPTIONS;
  readonly appearance = input<FuiSelectAppearance>('outline');
  readonly size = input<FuiSelectSize>('medium');
  readonly disabled = input(false);
  readonly invalid = input(false);
}
