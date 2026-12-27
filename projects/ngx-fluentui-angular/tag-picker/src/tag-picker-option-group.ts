import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  inject,
  input,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';

/**
 * Named group of options inside {@link FuiTagPickerList}.
 */
@Component({
  selector: 'fui-tag-picker-option-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tag-picker.css',
  templateUrl: './tag-picker-option-group.html',
  host: {
    class: 'fui-tag-picker-option-group',
    role: 'group',
    '[attr.aria-labelledby]': 'labelId',
  },
})
export class FuiTagPickerOptionGroup {
  protected readonly labelId = inject(FuiIdGenerator).next('fui-tag-picker-group-label');

  /** Visible heading for this group of options. */
  readonly label = input.required<string>();
}
