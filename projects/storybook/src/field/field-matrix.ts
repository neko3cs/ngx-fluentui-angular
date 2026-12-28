import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';
import { FIELD_ORIENTATIONS, FIELD_SIZES, FIELD_STATES } from './field-options';

@Component({
  selector: 'sb-field-matrix',
  imports: [FuiField, FuiInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './field-matrix.html',
})
export class FieldMatrix {
  protected readonly orientations = FIELD_ORIENTATIONS;
  protected readonly sizes = FIELD_SIZES;
  protected readonly states = FIELD_STATES;
}
