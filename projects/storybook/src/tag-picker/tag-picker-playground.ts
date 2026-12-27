import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import {
  FuiTagPicker,
  type FuiTagPickerAppearance,
  FuiTagPickerControl,
  FuiTagPickerGroup,
  FuiTagPickerInput,
  FuiTagPickerList,
  FuiTagPickerOption,
  type FuiTagPickerSize,
} from '@neko3cs/ngx-fluentui-angular/tag-picker';
import { FuiTag } from '@neko3cs/ngx-fluentui-angular/tags';
import { TAG_PICKER_OPTIONS } from './tag-picker-options';

@Component({
  selector: 'sb-tag-picker-playground',
  imports: [
    FuiTag,
    FuiTagPicker,
    FuiTagPickerControl,
    FuiTagPickerGroup,
    FuiTagPickerInput,
    FuiTagPickerList,
    FuiTagPickerOption,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tag-picker-playground.html',
})
export class TagPickerPlayground {
  readonly appearance = input<FuiTagPickerAppearance>('outline');
  readonly size = input<FuiTagPickerSize>('medium');
  readonly disabled = input(false);
  readonly noPopover = input(false);

  protected readonly selected = signal<readonly string[]>(['Angular']);
  protected readonly query = signal('');
  protected readonly options = computed(() => {
    const q = this.query().trim().toLowerCase();
    const chosen = this.selected();
    return TAG_PICKER_OPTIONS.filter(
      (opt) => !chosen.includes(opt) && opt.toLowerCase().includes(q),
    );
  });
}
