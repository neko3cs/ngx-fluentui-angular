import { ChangeDetectionStrategy, Component, input, linkedSignal } from '@angular/core';
import { FuiListbox, FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';
import { DROPDOWN_OPTIONS } from '../dropdown/dropdown-options';

@Component({
  selector: 'sb-listbox-playground',
  imports: [FuiListbox, FuiOption],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './listbox-playground.html',
})
export class ListboxPlayground {
  readonly multiselect = input(false);
  readonly disableAutoFocus = input(false);

  protected readonly options = DROPDOWN_OPTIONS;

  /** Cleared when `multiselect` changes, because its type depends on it. */
  protected readonly value = linkedSignal<string | readonly string[]>(() =>
    this.multiselect() ? [] : '',
  );
}
