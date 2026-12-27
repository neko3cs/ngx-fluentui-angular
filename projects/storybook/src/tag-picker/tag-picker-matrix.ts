import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  FuiTagPicker,
  FuiTagPickerControl,
  FuiTagPickerGroup,
  FuiTagPickerInput,
  FuiTagPickerList,
  FuiTagPickerOption,
} from '@neko3cs/ngx-fluentui-angular/tag-picker';
import { FuiTag } from '@neko3cs/ngx-fluentui-angular/tags';
import { TAG_PICKER_APPEARANCES, TAG_PICKER_SIZES } from './tag-picker-options';

@Component({
  selector: 'sb-tag-picker-matrix',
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
  templateUrl: './tag-picker-matrix.html',
})
export class TagPickerMatrix {
  protected readonly appearances = TAG_PICKER_APPEARANCES;
  protected readonly sizes = TAG_PICKER_SIZES;
}
