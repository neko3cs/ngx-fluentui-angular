import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  contentChildren,
  inject,
  input,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import { FuiOption } from './option';

/**
 * Fluent 2 OptionGroup following `@fluentui/react-components` v9: a labelled group of
 * `<fui-option>` elements inside `<fui-dropdown>`, `<fui-combobox>` or `<fui-listbox>`.
 */
@Component({
  selector: 'fui-option-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './option-group.html',
  host: {
    class: 'fui-option-group',
    role: 'group',
    '[attr.aria-labelledby]': 'label() ? labelId : null',
    '[attr.hidden]': "isEmpty() ? '' : null",
  },
})
export class FuiOptionGroup {
  protected readonly labelId = inject(FuiIdGenerator).next('option-group');
  private readonly options = contentChildren(FuiOption, { descendants: true });

  /** Group label. */
  readonly label = input<string>('');

  /** Hides the group while the combobox filter hides all of its options. */
  protected readonly isEmpty = computed(
    () => this.options().length > 0 && this.options().every((option) => !option.visible()),
  );
}
