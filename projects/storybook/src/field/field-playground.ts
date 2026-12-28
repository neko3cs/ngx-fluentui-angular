import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiField,
  type FuiFieldOrientation,
  type FuiFieldSize,
  type FuiFieldValidationState,
} from '@neko3cs/ngx-fluentui-angular/field';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';

@Component({
  selector: 'sb-field-playground',
  imports: [FuiField, FuiInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './field-playground.html',
})
export class FieldPlayground {
  readonly label = input('Example field');
  readonly hint = input('Hint text for this field.');
  readonly size = input<FuiFieldSize>('medium');
  readonly orientation = input<FuiFieldOrientation>('vertical');
  readonly required = input(false);
  readonly validationState = input<FuiFieldValidationState>('none');
  readonly validationMessage = input('');
}
