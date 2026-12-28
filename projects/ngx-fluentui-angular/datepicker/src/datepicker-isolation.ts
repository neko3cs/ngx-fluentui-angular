import { Directive, inject } from '@angular/core';
import { FUI_FIELD_CONTEXT } from '@neko3cs/ngx-fluentui-angular/field';
import { FUI_INPUT_POPUP, type FuiInputPopup } from '@neko3cs/ngx-fluentui-angular/input';
import { FUI_DATEPICKER_POPUP } from './datepicker-popup';

/**
 * Keeps the calendar inside the date picker from registering with the `<fui-field>` around it.
 * @internal
 */
@Directive({
  selector: '[fuiIsolateFieldContext]',
  providers: [{ provide: FUI_FIELD_CONTEXT, useValue: null }],
})
export class FuiIsolateFieldContext {}

/**
 * Same for the date picker's input, which also gets the popup's ARIA attributes.
 * @internal
 */
@Directive({
  selector: '[fuiDatePickerInput]',
  providers: [
    { provide: FUI_FIELD_CONTEXT, useValue: null },
    { provide: FUI_INPUT_POPUP, useFactory: (): FuiInputPopup => inject(FUI_DATEPICKER_POPUP) },
  ],
})
export class FuiDatePickerInput {}
