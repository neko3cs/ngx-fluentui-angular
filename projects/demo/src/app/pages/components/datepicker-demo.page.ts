import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { addDays } from '@neko3cs/ngx-fluentui-angular/calendar';
import {
  FuiDatePicker,
  type FuiDatePickerValidationResult,
} from '@neko3cs/ngx-fluentui-angular/datepicker';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormField, FuiButton, FuiDatePicker, FuiField],
  selector: 'app-datepicker-demo-page',
  templateUrl: './datepicker-demo.page.html',
})
export class DatePickerDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly minDate = addDays(new Date(), -7);
  protected readonly maxDate = addDays(new Date(), 30);
  protected readonly basic = signal<Date | null>(null);
  protected readonly typed = signal<Date | null>(null);
  protected readonly validation = signal<FuiDatePickerValidationResult | null>(null);

  protected readonly model = signal({ date: null as Date | null });
  protected readonly f = form(this.model, (path) => {
    required(path.date, {
      message: () => this.demoLocale.t('Pick a date.', '日付を選択してください。'),
    });
  });
}
