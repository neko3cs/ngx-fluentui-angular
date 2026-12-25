import { ChangeDetectionStrategy, Component, input, linkedSignal } from '@angular/core';
import { FuiCombobox } from '@neko3cs/ngx-fluentui-angular/combobox';
import {
  type FuiDropdownAppearance,
  type FuiDropdownSize,
  FuiOption,
} from '@neko3cs/ngx-fluentui-angular/dropdown';
import { DROPDOWN_OPTIONS } from '../dropdown/dropdown-options';

@Component({
  selector: 'sb-combobox-playground',
  imports: [FuiCombobox, FuiOption],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './combobox-playground.html',
})
export class ComboboxPlayground {
  readonly placeholder = input('Select an animal');
  readonly appearance = input<FuiDropdownAppearance>('outline');
  readonly size = input<FuiDropdownSize>('medium');
  readonly multiselect = input(false);
  readonly freeform = input(false);
  readonly clearable = input(false);
  readonly inlinePopup = input(false);
  readonly disabled = input(false);
  readonly invalid = input(false);

  protected readonly options = DROPDOWN_OPTIONS;

  /** Cleared when `multiselect` changes, because its type depends on it. */
  protected readonly value = linkedSignal<string | readonly string[]>(() =>
    this.multiselect() ? [] : '',
  );
}
